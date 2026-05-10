const bcrypt = require('bcryptjs');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../../.env') });

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

exports.seed = async function (knex) {
  // Wipe in dependency order
  await knex('order_items').del();
  await knex('orders').del();
  await knex('menu_items').del();
  await knex('menus').del();
  await knex('refresh_tokens').del();
  await knex('otps').del();
  await knex('settings').del();
  await knex('users').del();

  // Settings
  await knex('settings').insert({
    id: 1,
    service_name: "Maa's Kitchen",
    logo_url: null,
    tagline: 'Home-cooked goodness, delivered daily.',
    contact_phone: '+91 99999 99999',
    contact_email: 'hello@maaskitchen.com',
    booking_start_time: '07:00',
    booking_end_time: '23:59',
    is_locked: false,
    lock_message: "Booking is closed. Today's orders are locked in!",
    delivery_days: 'Mon,Tue,Wed,Thu,Fri,Sat',
    whatsapp_link: 'https://wa.me/919999999999',
    instagram_link: 'https://instagram.com/maaskitchen',
    facebook_link: 'https://facebook.com/maaskitchen',
    delivery_fee: 20,
  });

  // Admin — use .returning('id') which works for both pg and sqlite via knex
  const adminPwd = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'Admin@123', 12);
  const adminRows = await knex('users')
    .insert({
      name: process.env.ADMIN_NAME || 'Tiffin Admin',
      email: process.env.ADMIN_EMAIL || 'admin@tiffin.com',
      phone: process.env.ADMIN_PHONE || '9999999999',
      password_hash: adminPwd,
      role: 'admin',
      is_active: true,
    })
    .returning('id');

  // knex returns [{id: N}] for pg and [N] for sqlite
  const adminId = adminRows[0].id ?? adminRows[0];

  // Sample customer
  const custPwd = await bcrypt.hash('Customer@123', 12);
  await knex('users').insert({
    name: 'Riya Sharma',
    email: 'riya@example.com',
    phone: '9876543210',
    password_hash: custPwd,
    role: 'customer',
    street: '12 Marigold Lane',
    city: 'Pune',
    pincode: '411001',
    is_active: true,
  });

  const today = todayISO();

  // Helper: insert a menu and its items
  async function createMenu(category, items) {
    const menuRows = await knex('menus')
      .insert({
        date: today,
        category,
        is_published: true,
        created_by: adminId,
      })
      .returning('id');

    const menuId = menuRows[0].id ?? menuRows[0];

    for (const it of items) {
      await knex('menu_items').insert({ menu_id: menuId, ...it });
    }
  }

  await createMenu('lunch', [
    {
      name: 'Paneer Butter Masala Thali',
      description: 'Paneer butter masala with 2 rotis, jeera rice, salad & papad.',
      price: 180,
      image_url: null,
      is_available: true,
      max_quantity_per_order: 5,
    },
    {
      name: 'Rajma Chawal Combo',
      description: 'Slow-cooked rajma with steamed basmati rice and pickle.',
      price: 140,
      image_url: null,
      is_available: true,
      max_quantity_per_order: 5,
    },
    {
      name: 'Veg Biryani Bowl',
      description: 'Fragrant biryani with mixed vegetables, raita and salan.',
      price: 160,
      image_url: null,
      is_available: true,
      max_quantity_per_order: 5,
    },
  ]);

  await createMenu('dinner', [
    {
      name: 'Dal Tadka + Rotis',
      description: 'Yellow dal tadka with 3 rotis and onion salad.',
      price: 130,
      image_url: null,
      is_available: true,
      max_quantity_per_order: 5,
    },
    {
      name: 'Mix Veg Sabzi Thali',
      description: 'Seasonal mixed veg, 3 rotis, dal, rice, and pickle.',
      price: 150,
      image_url: null,
      is_available: true,
      max_quantity_per_order: 5,
    },
  ]);

  await createMenu('dessert', [
    {
      name: 'Gulab Jamun (4 pcs)',
      description: 'Soft, syrupy gulab jamun, freshly fried.',
      price: 60,
      image_url: null,
      is_available: true,
      max_quantity_per_order: 10,
    },
    {
      name: 'Kheer (250 ml)',
      description: 'Slow-simmered rice kheer with cardamom and almonds.',
      price: 70,
      image_url: null,
      is_available: true,
      max_quantity_per_order: 8,
    },
  ]);

  await createMenu('grocery', [
    {
      name: 'Homemade Ghee (500 ml)',
      description: 'Pure cow ghee, prepared in small batches.',
      price: 480,
      image_url: null,
      is_available: true,
      max_quantity_per_order: 3,
    },
    {
      name: 'Mango Pickle (250 g)',
      description: 'Traditional sun-cured mango pickle.',
      price: 180,
      image_url: null,
      is_available: true,
      max_quantity_per_order: 5,
    },
  ]);

  await createMenu('offer', [
    {
      name: 'Lunch + Dessert Combo',
      description: 'Any lunch thali + Gulab Jamun (2 pcs). Limited time!',
      price: 199,
      original_price: 240,
      discount_percent: 17,
      image_url: null,
      is_available: true,
      max_quantity_per_order: 3,
    },
  ]);
};
