/**
 * Initial schema for Tiffin Service - PostgreSQL compatible
 */
exports.up = async function (knex) {
  await knex.schema.createTable('users', (t) => {
    t.increments('id').primary();
    t.string('name').notNullable();
    t.string('email').notNullable().unique();
    t.string('phone').notNullable();
    t.string('password_hash').notNullable();
    t.enu('role', ['customer', 'admin']).notNullable().defaultTo('customer');
    t.string('street');
    t.string('city');
    t.string('pincode');
    t.boolean('is_active').notNullable().defaultTo(true);
    t.timestamp('created_at').defaultTo(knex.fn.now());
    t.timestamp('updated_at').defaultTo(knex.fn.now());
  });

  await knex.schema.createTable('menus', (t) => {
    t.increments('id').primary();
    t.date('date').notNullable();
    t.enu('category', ['lunch', 'dinner', 'dessert', 'grocery', 'offer']).notNullable();
    t.boolean('is_published').notNullable().defaultTo(false);
    t.integer('created_by').references('id').inTable('users').onDelete('SET NULL');
    t.timestamp('created_at').defaultTo(knex.fn.now());
    t.unique(['date', 'category']);
    t.index(['date']);
  });

  await knex.schema.createTable('menu_items', (t) => {
    t.increments('id').primary();
    t.integer('menu_id').notNullable().references('id').inTable('menus').onDelete('CASCADE');
    t.string('name').notNullable();
    t.text('description');
    t.decimal('price', 10, 2).notNullable();
    t.string('image_url');
    t.boolean('is_available').notNullable().defaultTo(true);
    t.integer('max_quantity_per_order').notNullable().defaultTo(5);
    // Offer-specific fields
    t.decimal('original_price', 10, 2);
    t.integer('discount_percent');
    t.timestamp('created_at').defaultTo(knex.fn.now());
    t.timestamp('updated_at').defaultTo(knex.fn.now());
    t.index(['menu_id']);
  });

  await knex.schema.createTable('orders', (t) => {
    t.increments('id').primary();
    t.integer('user_id').notNullable().references('id').inTable('users').onDelete('CASCADE');
    t.date('order_date').notNullable();
    t.date('delivery_date').notNullable();
    t.decimal('total_amount', 10, 2).notNullable();
    t.enu('status', ['pending', 'confirmed', 'preparing', 'dispatched', 'delivered', 'cancelled'])
      .notNullable()
      .defaultTo('pending');
    t.enu('payment_status', ['unpaid', 'paid', 'refunded']).notNullable().defaultTo('unpaid');
    t.string('payment_id');
    t.string('delivery_street');
    t.string('delivery_city');
    t.string('delivery_pincode');
    t.text('notes');
    t.timestamp('created_at').defaultTo(knex.fn.now());
    t.index(['user_id']);
    t.index(['order_date']);
    t.index(['status']);
  });

  await knex.schema.createTable('order_items', (t) => {
    t.increments('id').primary();
    t.integer('order_id').notNullable().references('id').inTable('orders').onDelete('CASCADE');
    t.integer('menu_item_id').references('id').inTable('menu_items').onDelete('SET NULL');
    t.string('name').notNullable();
    t.string('category').notNullable();
    t.integer('quantity').notNullable();
    t.decimal('unit_price', 10, 2).notNullable();
    t.decimal('subtotal', 10, 2).notNullable();
    t.index(['order_id']);
  });

  await knex.schema.createTable('settings', (t) => {
    t.increments('id').primary();
    t.string('service_name').notNullable().defaultTo('Tiffin Express');
    t.string('logo_url');
    t.string('tagline').defaultTo('Home-cooked meals delivered fresh.');
    t.string('contact_phone');
    t.string('contact_email');
    t.string('booking_start_time').notNullable().defaultTo('07:00');
    t.string('booking_end_time').notNullable().defaultTo('11:00');
    t.boolean('is_locked').notNullable().defaultTo(false);
    t.text('lock_message').defaultTo("Booking is closed. Today's orders are locked in!");
    t.string('delivery_days').defaultTo('Mon,Tue,Wed,Thu,Fri,Sat'); // CSV
    t.string('whatsapp_link');
    t.string('instagram_link');
    t.string('facebook_link');
    t.decimal('delivery_fee', 10, 2).notNullable().defaultTo(0);
    t.timestamp('updated_at').defaultTo(knex.fn.now());
  });

  await knex.schema.createTable('refresh_tokens', (t) => {
    t.increments('id').primary();
    t.integer('user_id').notNullable().references('id').inTable('users').onDelete('CASCADE');
    t.string('token').notNullable().unique();
    t.timestamp('expires_at').notNullable();
    t.boolean('revoked').notNullable().defaultTo(false);
    t.timestamp('created_at').defaultTo(knex.fn.now());
    t.index(['token']);
  });

  await knex.schema.createTable('otps', (t) => {
    t.increments('id').primary();
    t.string('phone').notNullable();
    t.string('code').notNullable();
    t.string('purpose').notNullable().defaultTo('reset_password');
    t.timestamp('expires_at').notNullable();
    t.boolean('used').notNullable().defaultTo(false);
    t.timestamp('created_at').defaultTo(knex.fn.now());
    t.index(['phone']);
  });
};

exports.down = async function (knex) {
  await knex.schema.dropTableIfExists('otps');
  await knex.schema.dropTableIfExists('refresh_tokens');
  await knex.schema.dropTableIfExists('settings');
  await knex.schema.dropTableIfExists('order_items');
  await knex.schema.dropTableIfExists('orders');
  await knex.schema.dropTableIfExists('menu_items');
  await knex.schema.dropTableIfExists('menus');
  await knex.schema.dropTableIfExists('users');
};
