const pool = require("../database/db");

/**
 * Entrada:  numeroPedido, valorTotal, dataCriacao, items[idItem, quantidadeItem, valorItem]
 * Saída:    orderId, value, creationDate, items[productId, quantity, price]
 *
 * @param {Object} body - Corpo da requisição
 * @returns {{ orderId, value, creationDate, mappedItems }}
 */
const mapOrderPayload = (body) => {
  const { numeroPedido, valorTotal, dataCriacao, items } = body;

  const orderId = numeroPedido;
  const value = valorTotal;
  const creationDate = new Date(dataCriacao).toISOString();

  const mappedItems = items.map((item) => ({
    productId: Number(item.idItem),
    quantity: item.quantidadeItem,
    price: item.valorItem,
  }));

  return { orderId, value, creationDate, mappedItems };
};

// ──────────────────────────────────────────────────────────────────────────────
// POST /order
// ──────────────────────────────────────────────────────────────────────────────

/**
 * Cria um novo pedido.
 * Insere o pedido e seus itens dentro de uma transação para garantir consistência.
 *
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
const createOrder = async (req, res, next) => {
  const client = await pool.connect();
  try {
    const { orderId, value, creationDate, mappedItems } = mapOrderPayload(
      req.body,
    );

    await client.query("BEGIN");

    // Insere o pedido na tabela Order
    await client.query(
      `INSERT INTO "Order" ("orderId", "value", "creationDate") VALUES ($1, $2, $3)`,
      [orderId, value, creationDate],
    );

    // Insere cada item na tabela Items
    for (const item of mappedItems) {
      await client.query(
        `INSERT INTO "Items" ("orderId", "productId", "quantity", "price") VALUES ($1, $2, $3, $4)`,
        [orderId, item.productId, item.quantity, item.price],
      );
    }

    await client.query("COMMIT");

    return res.status(201).json({
      message: "Pedido criado com sucesso.",
      order: {
        orderId,
        value,
        creationDate,
        items: mappedItems,
      },
    });
  } catch (err) {
    await client.query("ROLLBACK");
    next(err);
  } finally {
    client.release();
  }
};

// ──────────────────────────────────────────────────────────────────────────────
// GET /order/:numeroPedido
// ──────────────────────────────────────────────────────────────────────────────

/**
 * Busca um pedido pelo seu número (orderId) passado como parâmetro na URL.
 *
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
const getOrderById = async (req, res, next) => {
  try {
    const { numeroPedido } = req.params;

    // Busca o pedido
    const orderResult = await pool.query(
      `SELECT "orderId", "value", "creationDate" FROM "Order" WHERE "orderId" = $1`,
      [numeroPedido],
    );

    if (orderResult.rows.length === 0) {
      return res.status(404).json({
        error: "Não encontrado",
        message: `Pedido com número "${numeroPedido}" não foi encontrado.`,
      });
    }

    // Busca os itens do pedido
    const itemsResult = await pool.query(
      `SELECT "productId", "quantity", "price" FROM "Items" WHERE "orderId" = $1`,
      [numeroPedido],
    );

    const order = orderResult.rows[0];
    order.items = itemsResult.rows;

    return res.status(200).json(order);
  } catch (err) {
    next(err);
  }
};

// ──────────────────────────────────────────────────────────────────────────────
// GET /order/list
// ──────────────────────────────────────────────────────────────────────────────

/**
 * Lista todos os pedidos com seus respectivos itens.
 *
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
const listOrders = async (_req, res, next) => {
  try {
    // Busca todos os pedidos
    const ordersResult = await pool.query(
      `SELECT "orderId", "value", "creationDate" FROM "Order" ORDER BY "creationDate" DESC`,
    );

    if (ordersResult.rows.length === 0) {
      return res
        .status(200)
        .json({ message: "Nenhum pedido encontrado.", orders: [] });
    }

    // Para cada pedido, busca os itens correspondentes
    const orders = await Promise.all(
      ordersResult.rows.map(async (order) => {
        const itemsResult = await pool.query(
          `SELECT "productId", "quantity", "price" FROM "Items" WHERE "orderId" = $1`,
          [order.orderId],
        );
        return { ...order, items: itemsResult.rows };
      }),
    );

    return res.status(200).json({ total: orders.length, orders });
  } catch (err) {
    next(err);
  }
};

// ──────────────────────────────────────────────────────────────────────────────
// PUT /order/:numeroPedido
// ──────────────────────────────────────────────────────────────────────────────

/**
 * Atualiza um pedido existente pelo seu número passado como parâmetro na URL.
 * Remove os itens antigos e insere os novos dentro de uma transação.
 *
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
const updateOrder = async (req, res, next) => {
  const client = await pool.connect();
  try {
    const { numeroPedido } = req.params;

    // Verifica se o pedido existe
    const existing = await client.query(
      `SELECT "orderId" FROM "Order" WHERE "orderId" = $1`,
      [numeroPedido],
    );

    if (existing.rows.length === 0) {
      return res.status(404).json({
        error: "Não encontrado",
        message: `Pedido com número "${numeroPedido}" não foi encontrado.`,
      });
    }

    const { value, creationDate, mappedItems } = mapOrderPayload(req.body);

    await client.query("BEGIN");

    // Atualiza os dados do pedido
    await client.query(
      `UPDATE "Order" SET "value" = $1, "creationDate" = $2 WHERE "orderId" = $3`,
      [value, creationDate, numeroPedido],
    );

    // Remove os itens antigos (ON DELETE CASCADE cuida dos itens automaticamente se o pedido for deletado,
    // mas aqui atualizamos manualmente para manter o orderId e atualizar os itens)
    await client.query(`DELETE FROM "Items" WHERE "orderId" = $1`, [
      numeroPedido,
    ]);

    // Insere os novos itens
    for (const item of mappedItems) {
      await client.query(
        `INSERT INTO "Items" ("orderId", "productId", "quantity", "price") VALUES ($1, $2, $3, $4)`,
        [numeroPedido, item.productId, item.quantity, item.price],
      );
    }

    await client.query("COMMIT");

    return res.status(200).json({
      message: "Pedido atualizado com sucesso.",
      order: {
        orderId: numeroPedido,
        value,
        creationDate,
        items: mappedItems,
      },
    });
  } catch (err) {
    await client.query("ROLLBACK");
    next(err);
  } finally {
    client.release();
  }
};

// ──────────────────────────────────────────────────────────────────────────────
// DELETE /order/:numeroPedido
// ──────────────────────────────────────────────────────────────────────────────

/**
 * Deleta um pedido pelo número passado como parâmetro na URL.
 * Os itens são removidos automaticamente pela constraint ON DELETE CASCADE.
 *
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
const deleteOrder = async (req, res, next) => {
  try {
    const { numeroPedido } = req.params;

    const result = await pool.query(
      `DELETE FROM "Order" WHERE "orderId" = $1 RETURNING "orderId"`,
      [numeroPedido],
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        error: "Não encontrado",
        message: `Pedido com número "${numeroPedido}" não foi encontrado.`,
      });
    }

    return res.status(200).json({
      message: `Pedido "${numeroPedido}" deletado com sucesso.`,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createOrder,
  getOrderById,
  listOrders,
  updateOrder,
  deleteOrder,
};
