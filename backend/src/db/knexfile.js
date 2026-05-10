const path = require('path');
const fs = require('fs');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

const backendRoot = path.resolve(__dirname, '../../');
const dbFile = process.env.DB_FILE || './data/tiffin.sqlite';
const filename = path.isAbsolute(dbFile) ? dbFile : path.resolve(backendRoot, dbFile);

// Ensure the data directory exists before knex tries to open the DB
const dataDir = path.dirname(filename);
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

module.exports = {
  client: 'better-sqlite3',
  connection: {
    filename,
  },
  useNullAsDefault: true,
  migrations: {
    directory: path.resolve(__dirname, 'migrations'),
  },
  seeds: {
    directory: path.resolve(__dirname, 'seeds'),
  },
  pool: {
    afterCreate: (conn, cb) => {
      conn.pragma('foreign_keys = ON');
      cb();
    },
  },
};
