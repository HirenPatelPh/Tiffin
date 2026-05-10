const db = require('../db');

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

const VALID_CATEGORIES = ['lunch', 'dinner', 'dessert', 'grocery', 'offer'];

async function fetchMenuByDate(date, opts = {}) {
  const { onlyPublished = true } = opts;
  const menusQuery = db('menus').where({ date });
  if (onlyPublished) menusQuery.andWhere({ is_published: true });
  const menus = await menusQuery.select();
  if (!menus.length) return [];
  const menuIds = menus.map((m) => m.id);
  const items = await db('menu_items').whereIn('menu_id', menuIds).select();

  return menus.map((m) => ({
    id: m.id,
    date: m.date,
    category: m.category,
    isPublished: !!m.is_published,
    items: items
      .filter((it) => it.menu_id === m.id)
      .map((it) => ({
        id: it.id,
        menuId: it.menu_id,
        name: it.name,
        description: it.description,
        price: Number(it.price),
        imageUrl: it.image_url,
        isAvailable: !!it.is_available,
        maxQuantityPerOrder: it.max_quantity_per_order,
        originalPrice: it.original_price !== null ? Number(it.original_price) : null,
        discountPercent: it.discount_percent,
      })),
  }));
}

exports.getToday = async (_req, res) => {
  const data = await fetchMenuByDate(todayISO(), { onlyPublished: true });
  res.json({ date: todayISO(), categories: data });
};

exports.getByDate = async (req, res) => {
  const date = req.query.date || todayISO();
  const onlyPublished = !req.user || req.user.role !== 'admin';
  const data = await fetchMenuByDate(date, { onlyPublished });
  res.json({ date, categories: data });
};

exports.createItem = async (req, res) => {
  const {
    date,
    category,
    name,
    description,
    price,
    imageUrl,
    isAvailable = true,
    maxQuantityPerOrder = 5,
    originalPrice = null,
    discountPercent = null,
  } = req.body;
  if (!date || !category || !name || price === undefined) {
    return res.status(400).json({ error: 'date, category, name and price are required' });
  }
  if (!VALID_CATEGORIES.includes(category)) {
    return res.status(400).json({ error: `Invalid category. Allowed: ${VALID_CATEGORIES.join(', ')}` });
  }

  // Find or create the menu row for this (date, category)
  let menu = await db('menus').where({ date, category }).first();
  if (!menu) {
    const [id] = await db('menus').insert({
      date,
      category,
      is_published: false,
      created_by: req.user.id,
    });
    menu = await db('menus').where({ id }).first();
  }

  const [itemId] = await db('menu_items').insert({
    menu_id: menu.id,
    name,
    description: description || null,
    price,
    image_url: imageUrl || null,
    is_available: isAvailable ? 1 : 0,
    max_quantity_per_order: maxQuantityPerOrder,
    original_price: originalPrice,
    discount_percent: discountPercent,
  });

  const item = await db('menu_items').where({ id: itemId }).first();
  res.status(201).json({ item, menuId: menu.id });
};

exports.updateItem = async (req, res) => {
  const { id } = req.params;
  const item = await db('menu_items').where({ id }).first();
  if (!item) return res.status(404).json({ error: 'Item not found' });

  const updatable = [
    'name',
    'description',
    'price',
    'image_url',
    'is_available',
    'max_quantity_per_order',
    'original_price',
    'discount_percent',
  ];
  const updates = { updated_at: db.fn.now() };
  const map = {
    name: 'name',
    description: 'description',
    price: 'price',
    imageUrl: 'image_url',
    isAvailable: 'is_available',
    maxQuantityPerOrder: 'max_quantity_per_order',
    originalPrice: 'original_price',
    discountPercent: 'discount_percent',
  };
  for (const k of Object.keys(map)) {
    if (k in req.body) {
      const dbCol = map[k];
      let v = req.body[k];
      if (dbCol === 'is_available') v = v ? 1 : 0;
      updates[dbCol] = v;
    }
  }
  await db('menu_items').where({ id }).update(updates);
  const updated = await db('menu_items').where({ id }).first();
  res.json({ item: updated });
};

exports.deleteItem = async (req, res) => {
  const { id } = req.params;
  const item = await db('menu_items').where({ id }).first();
  if (!item) return res.status(404).json({ error: 'Item not found' });
  // Soft delete: mark unavailable
  await db('menu_items').where({ id }).update({ is_available: 0, updated_at: db.fn.now() });
  res.json({ ok: true });
};

exports.hardDeleteItem = async (req, res) => {
  const { id } = req.params;
  await db('menu_items').where({ id }).del();
  res.json({ ok: true });
};

exports.publishMenu = async (req, res) => {
  const { id } = req.params; // menu id
  const { isPublished } = req.body;
  const menu = await db('menus').where({ id }).first();
  if (!menu) return res.status(404).json({ error: 'Menu not found' });
  await db('menus')
    .where({ id })
    .update({ is_published: isPublished ? 1 : 0 });
  const updated = await db('menus').where({ id }).first();
  res.json({ menu: updated });
};

exports.copyFromDate = async (req, res) => {
  const { fromDate, toDate } = req.body;
  if (!fromDate || !toDate) return res.status(400).json({ error: 'fromDate and toDate required' });

  const sourceMenus = await db('menus').where({ date: fromDate }).select();
  if (!sourceMenus.length) return res.status(404).json({ error: 'No menu on source date' });

  for (const sm of sourceMenus) {
    const existing = await db('menus').where({ date: toDate, category: sm.category }).first();
    let targetMenuId;
    if (existing) {
      targetMenuId = existing.id;
    } else {
      const [id] = await db('menus').insert({
        date: toDate,
        category: sm.category,
        is_published: false,
        created_by: req.user.id,
      });
      targetMenuId = id;
    }
    const items = await db('menu_items').where({ menu_id: sm.id }).select();
    for (const it of items) {
      await db('menu_items').insert({
        menu_id: targetMenuId,
        name: it.name,
        description: it.description,
        price: it.price,
        image_url: it.image_url,
        is_available: it.is_available,
        max_quantity_per_order: it.max_quantity_per_order,
        original_price: it.original_price,
        discount_percent: it.discount_percent,
      });
    }
  }
  const data = await fetchMenuByDate(toDate, { onlyPublished: false });
  res.json({ date: toDate, categories: data });
};
