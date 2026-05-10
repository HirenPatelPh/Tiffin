const db = require('../db');

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function nextDeliveryDate(deliveryDays) {
  // deliveryDays is array of day codes ['Mon','Tue',...]
  const codes = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  let d = new Date();
  for (let i = 0; i < 7; i += 1) {
    d.setDate(d.getDate() + (i === 0 ? 0 : 1));
    if (deliveryDays.includes(codes[d.getDay()])) {
      return d.toISOString().slice(0, 10);
    }
  }
  return todayISO();
}

async function getSettings() {
  return db('settings').orderBy('id').first();
}

exports.placeOrder = async (req, res) => {
  const settings = await getSettings();
  if (settings && settings.is_locked) {
    return res.status(423).json({ error: settings.lock_message || 'Booking is closed' });
  }

  const { items, notes, deliveryAddress } = req.body;
  if (!Array.isArray(items) || !items.length) {
    return res.status(400).json({ error: 'Order must contain at least one item' });
  }

  // Validate menu items and compute totals server-side
  const ids = items.map((i) => i.menuItemId).filter(Boolean);
  if (!ids.length) return res.status(400).json({ error: 'Invalid items' });

  const dbItems = await db('menu_items').whereIn('id', ids).select();
  const dbMenus = await db('menus')
    .whereIn('id', dbItems.map((d) => d.menu_id))
    .select();
  const menuById = Object.fromEntries(dbMenus.map((m) => [m.id, m]));

  const orderRows = [];
  let total = 0;
  for (const wanted of items) {
    const dbItem = dbItems.find((d) => d.id === wanted.menuItemId);
    if (!dbItem || !dbItem.is_available) {
      return res.status(400).json({ error: `Item ${wanted.menuItemId} not available` });
    }
    const qty = Math.max(1, Math.min(Number(wanted.quantity) || 1, dbItem.max_quantity_per_order));
    const unitPrice = Number(dbItem.price);
    const subtotal = +(unitPrice * qty).toFixed(2);
    total += subtotal;
    orderRows.push({
      menu_item_id: dbItem.id,
      name: dbItem.name,
      category: menuById[dbItem.menu_id]?.category || 'unknown',
      quantity: qty,
      unit_price: unitPrice,
      subtotal,
    });
  }

  const deliveryFee = Number(settings?.delivery_fee || 0);
  total = +(total + deliveryFee).toFixed(2);

  // Determine delivery date
  const days = (settings?.delivery_days || 'Mon,Tue,Wed,Thu,Fri,Sat').split(',');
  const deliveryDate = nextDeliveryDate(days);

  // Use a transaction
  const trx = await db.transaction();
  try {
    const [orderId] = await trx('orders').insert({
      user_id: req.user.id,
      order_date: todayISO(),
      delivery_date: deliveryDate,
      total_amount: total,
      status: 'confirmed',
      payment_status: 'unpaid',
      delivery_street: deliveryAddress?.street || null,
      delivery_city: deliveryAddress?.city || null,
      delivery_pincode: deliveryAddress?.pincode || null,
      notes: notes || null,
    });
    for (const r of orderRows) {
      await trx('order_items').insert({ order_id: orderId, ...r });
    }
    await trx.commit();
    const order = await db('orders').where({ id: orderId }).first();
    const oitems = await db('order_items').where({ order_id: orderId }).select();
    res.status(201).json({ order: { ...order, items: oitems } });
  } catch (e) {
    await trx.rollback();
    throw e;
  }
};

exports.myOrders = async (req, res) => {
  const orders = await db('orders').where({ user_id: req.user.id }).orderBy('id', 'desc').select();
  if (!orders.length) return res.json({ orders: [] });
  const ids = orders.map((o) => o.id);
  const items = await db('order_items').whereIn('order_id', ids).select();
  res.json({
    orders: orders.map((o) => ({
      ...o,
      items: items.filter((it) => it.order_id === o.id),
    })),
  });
};

exports.getOrder = async (req, res) => {
  const { id } = req.params;
  const order = await db('orders').where({ id }).first();
  if (!order) return res.status(404).json({ error: 'Order not found' });
  if (req.user.role !== 'admin' && order.user_id !== req.user.id) {
    return res.status(403).json({ error: 'Forbidden' });
  }
  const items = await db('order_items').where({ order_id: id }).select();
  const customer = await db('users').where({ id: order.user_id }).first();
  res.json({
    order: {
      ...order,
      items,
      customer: customer
        ? { id: customer.id, name: customer.name, email: customer.email, phone: customer.phone }
        : null,
    },
  });
};

exports.cancelOrder = async (req, res) => {
  const { id } = req.params;
  const order = await db('orders').where({ id }).first();
  if (!order) return res.status(404).json({ error: 'Order not found' });
  if (order.user_id !== req.user.id) return res.status(403).json({ error: 'Forbidden' });
  if (!['pending', 'confirmed'].includes(order.status)) {
    return res.status(400).json({ error: 'Order can no longer be cancelled' });
  }
  await db('orders').where({ id }).update({ status: 'cancelled' });
  res.json({ ok: true });
};

exports.updateStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const ALLOWED = ['pending', 'confirmed', 'preparing', 'dispatched', 'delivered', 'cancelled'];
  if (!ALLOWED.includes(status)) return res.status(400).json({ error: 'Invalid status' });
  const order = await db('orders').where({ id }).first();
  if (!order) return res.status(404).json({ error: 'Order not found' });
  await db('orders').where({ id }).update({ status });
  const updated = await db('orders').where({ id }).first();
  res.json({ order: updated });
};
