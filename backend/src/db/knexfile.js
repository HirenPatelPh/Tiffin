const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

const isProduction = process.env.NODE_ENV === 'production';

const baseConfig = {
  migrations: {
    directory: path.resolve(__dirname, 'migrations'),
  },
  seeds: {
    directory: path.resolve(__dirname, 'seeds'),
  },
};

if (isProduction || process.env.DATABASE_URL) {
  // PostgreSQL (Railway production)
  module.exports = {
    ...baseConfig,
    client: 'pg',
    connection: {
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.DATABASE_SSL === 'false' ? false : { rejectUnauthorized: false },
    },
  };
} else {
  // SQLite (local development fallback)
  const fs = require('fs');
  const dbFile = process.env.DB_FILE || './data/tiffin.sqlite';
  const backendRoot = path.resolve(__dirname, '../../');
  const filename = path.isAbsolute(dbFile) ? dbFile : path.resolve(backendRoot, dbFile);

  const dataDir = path.dirname(filename);
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  module.exports = {
    ...baseConfig,
    client: 'better-sqlite3',
    connection: { filename },
    useNullAsDefault: true,
    pool: {
      afterCreate: (conn, cb) => {
        conn.pragma('foreign_keys = ON');
        cb();
      },
    },
  };
}
