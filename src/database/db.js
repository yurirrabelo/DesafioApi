const { Pool } = require('pg');

/**
 * Pool de conexões com o banco de dados PostgreSQL.
 * Reutiliza conexões para melhor performance.
 */
const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 5432,
  user: process.env.DB_USER || 'admin',
  password: process.env.DB_PASSWORD || 'admin123',
  database: process.env.DB_NAME || 'ordersdb',
});

// Evento de erro no pool de conexões
pool.on('error', (err) => {
  console.error('Erro inesperado no pool de conexões:', err.message);
});

module.exports = pool;
