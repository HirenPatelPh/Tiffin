const knex = require('knex');
const fs = require('fs');
const path = require('path');
const config = require('./knexfile');

// For SQLite: ensure data directory exists
if (config.client === 'better-sqlite3' && config.connection && config.connection.filename) {
  const dbDir = path.dirname(config.connection.filename);
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }
}

const db = knex(config);

module.exports = db;
