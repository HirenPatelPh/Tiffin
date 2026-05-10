const db = require('../db');

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

exports.dashboard = async (_req, res) => {
  const today = todayISO();
  const todaysOrders = await db('orders')
    .where({ order_date: today })
    .whereNot({ status: 'cancelled' })
    .select();
  const todaysRevenue = todaysOrders.reduce((s, o) => s + Number(o.total_amount), 0);
  const pending = await db('orders').whereIn('status', ['pending', 'confirmed', 'preparing']).count('id as c').first();
  const customers = await db('users').where({ role: 'customer', is_active: true }).count('id as c').first();

  // Recent orders (last 10)
  const recent = await db('orders').orderBy('id', 'desc').limit(10).select();
  const userIds = [...new Set(recent.map((r) => r.user_id))];
  const users = userIds.length ? await db('users').whereIn('id', userIds).select() : [];
  const userMap = Object.fromEntries(users.map((u) => [u.id, u]));

  res.json({
    metrics: {
      todaysOrders: todaysOrders.length,
      todaysRevenue: +todaysRevenue.toFixed(2),
      pendingOrders: Number(pending?.c || 0),
      activeCustomers: Number(customers?.c || 0),
    },
    recentOrders: recent.map((r) => ({
      id: r.id,
      orderDate: r.order_date,
      total: Number(r.total_amount),
      status: r.status,
      paymentStatus: r.payment_status,
      customerName: userMap[r.user_id]?.name || 'Unknown',
    })),
  });
};

exports.listOrders = async (req, res) => {
  const { status, paymentStatus, fromDate, toDate, search, page = 1, pageSize = 20 } = req.query;
  let q = db('orders').leftJoin('users', 'orders.user_id', 'users.id').select(
    'orders.*',
    'users.name as customer_name',
    'users.email as customer_email',
    'users.phone as customer_phone',
  );
  if (status) q = q.where('orders.status', status);
  if (paymentStatus) q = q.where('orders.payment_status', paymentStatus);
  if (fromDate) q = q.where('orders.order_date', '>=', fromDate);
  if (toDate) q = q.where('orders.order_date', '<=', toDate);
  if (search) {
    q = q.andWhere((b) => {
      b.where('users.name', 'like', `%${search}%`)
        .orWhere('users.email', 'like', `%${search}%`)
        .orWhere('orders.id', 'like', `%${search}%`);
    });
  }
  const total = await q.clone().clearSelect().count('orders.id as c').first();
  const rows = await q
    .orderBy('orders.id', 'desc')
    .limit(Number(pageSize))
    .offset((Number(page) - 1) * Number(pageSize));
  res.json({
    orders: rows,
    total: Number(total?.c || 0),
    page: Number(page),
    pageSize: Number(pageSize),
  });
};

exports.listCustomers = async (req, res) => {
  const { search, page = 1, pageSize = 20 } = req.query;
  let q = db('users').where({ role: 'customer' });
  if (search) {
    q = q.andWhere((b) => {
      b.where('name', 'like', `%${search}%`)
        .orWhere('phone', 'like', `%${search}%`)
        .orWhere('email', 'like', `%${search}%`);
    });
  }
  const total = await q.clone().clearSelect().count('id as c').first();
  const rows = await q
    .orderBy('id', 'desc')
    .limit(Number(pageSize))
    .offset((Number(page) - 1) * Number(pageSize))
    .select('id', 'name', 'email', 'phone', 'street', 'city', 'pincode', 'is_active', 'created_at');
  // Add order counts
  const ids = rows.map((r) => r.id);
  let counts = [];
  if (ids.length) {
    counts = await db('orders').whereIn('user_id', ids).select('user_id').count('id as c').groupBy('user_id');
  }
  const cMap = Object.fromEntries(counts.map((c) => [c.user_id, Number(c.c)]));
  res.json({
    customers: rows.map((r) => ({ ...r, orderCount: cMap[r.id] || 0 })),
    total: Number(total?.c || 0),
    page: Number(page),
    pageSize: Number(pageSize),
  });
};

exports.toggleCustomerActive = async (req, res) => {
  const { id } = req.params;
  const u = await db('users').where({ id, role: 'customer' }).first();
  if (!u) return res.status(404).json({ error: 'Customer not found' });
  await db('users').where({ id }).update({ is_active: u.is_active ? 0 : 1, updated_at: db.fn.now() });
  const updated = await db('users').where({ id }).first();
  res.json({ user: updated });
};

exports.reports = async (req, res) => {
  const { fromDate, toDate } = req.query;
  const from = fromDate || new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10);
  const to = toDate || todayISO();

  // Revenue by date
  const revenueRaw = await db('orders')
    .whereNot({ status: 'cancelled' })
    .whereBetween('order_date', [from, to])
    .select('order_date')
    .sum('total_amount as revenue')
    .count('id as orders')
    .groupBy('order_date')
    .orderBy('order_date');

  // Orders by category (sum of subtotals on order_items)
  const byCategory = await db('order_items')
    .join('orders', 'order_items.order_id', 'orders.id')
    .whereNot('orders.status', 'cancelled')
    .whereBetween('orders.order_date', [from, to])
    .select('order_items.category')
    .sum('order_items.subtotal as revenue')
    .sum('order_items.quantity as quantity')
    .groupBy('order_items.category');

  // Top items
  const topItems = await db('order_items')
    .join('orders', 'order_items.order_id', 'orders.id')
    .whereNot('orders.status', 'cancelled')
    .whereBetween('orders.order_date', [from, to])
    .select('order_items.name')
    .sum('order_items.quantity as quantity')
    .sum('order_items.subtotal as revenue')
    .groupBy('order_items.name')
    .orderBy('quantity', 'desc')
    .limit(5);

  // Customer growth
  const customerGrowth = await db('users')
    .where({ role: 'customer' })
    .whereBetween(db.raw("substr(created_at, 1, 10)"), [from, to])
    .select(db.raw("substr(created_at, 1, 10) as date"))
    .count('id as count')
    .groupBy('date')
    .orderBy('date');

  res.json({
    range: { fromDate: from, toDate: to },
    revenueByDate: revenueRaw.map((r) => ({
      date: r.order_date,
      revenue: Number(r.revenue || 0),
      orders: Number(r.orders || 0),
    })),
    ordersByCategory: byCategory.map((c) => ({
      category: c.category,
      revenue: Number(c.revenue || 0),
      quantity: Number(c.quantity || 0),
    })),
    topItems: topItems.map((t) => ({
      name: t.name,
      quantity: Number(t.quantity || 0),
      revenue: Number(t.revenue || 0),
    })),
    customerGrowth: customerGrowth.map((c) => ({ date: c.date, count: Number(c.count || 0) })),
  });
};

exports.exportOrdersCsv = async (req, res) => {
  const { fromDate, toDate } = req.query;
  let q = db('orders').leftJoin('users', 'orders.user_id', 'users.id').select(
    'orders.id',
    'orders.order_date',
    'orders.delivery_date',
    'orders.total_amount',
    'orders.status',
    'orders.payment_status',
    'users.name as customer_name',
    'users.email as customer_email',
    'users.phone as customer_phone',
  );
  if (fromDate) q = q.where('orders.order_date', '>=', fromDate);
  if (toDate) q = q.where('orders.order_date', '<=', toDate);
  const rows = await q.orderBy('orders.id', 'desc');

  const header = [
    'OrderID',
    'OrderDate',
    'DeliveryDate',
    'Customer',
    'Email',
    'Phone',
    'Total',
    'Status',
    'Payment',
  ];
  const csvLines = [header.join(',')];
  for (const r of rows) {
    csvLines.push(
      [
        r.id,
        r.order_date,
        r.delivery_date,
        `"${(r.customer_name || '').replace(/"/g, '""')}"`,
        `"${r.customer_email || ''}"`,
        `"${r.customer_phone || ''}"`,
        r.total_amount,
        r.status,
        r.payment_status,
      ].join(','),
    );
  }
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="orders.csv"');
  res.send(csvLines.join('\n'));
};
