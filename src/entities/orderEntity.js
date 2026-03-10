const pool = require("../database/db");

const CREATE_ORDER_TABLE = `
  CREATE TABLE IF NOT EXISTS "Order" (
    "orderId"      VARCHAR(150) PRIMARY KEY,
    "value"        NUMERIC(15, 2) NOT NULL,
    "creationDate" TIMESTAMP WITH TIME ZONE NOT NULL
  );
`;

const CREATE_ITEMS_TABLE = `
  CREATE TABLE IF NOT EXISTS "Items" (
    "id"        SERIAL PRIMARY KEY,
    "orderId"   VARCHAR(150) NOT NULL REFERENCES "Order"("orderId") ON DELETE CASCADE,
    "productId" INTEGER NOT NULL,
    "quantity"  INTEGER NOT NULL,
    "price"     NUMERIC(15, 2) NOT NULL
  );
`;

const initDatabase = async () => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query(CREATE_ORDER_TABLE);
    await client.query(CREATE_ITEMS_TABLE);
    await client.query("COMMIT");
    console.log("Tabelas do banco de dados inicializadas com sucesso");
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
};

module.exports = { initDatabase };
