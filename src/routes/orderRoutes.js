const { Router } = require('express');
const orderController = require('../controllers/orderController');
const validateOrder = require('../middleware/validateOrder');
const authMiddleware = require('../middleware/authMiddleware');

const router = Router();

/**
 * @swagger
 * /order:
 *   post:
 *     summary: Cria um novo pedido
 *     tags: [Pedidos]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/OrderInput'
 *     responses:
 *       201:
 *         description: Pedido criado com sucesso
 *       400:
 *         description: Dados inválidos
 *       401:
 *         description: Não autorizado
 *       409:
 *         description: Pedido já existe
 */
router.post('/', authMiddleware, validateOrder, orderController.createOrder);

/**
 * @swagger
 * /order/list:
 *   get:
 *     summary: Lista todos os pedidos
 *     tags: [Pedidos]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de pedidos retornada com sucesso
 *       401:
 *         description: Não autorizado
 */
// ATENÇÃO: /list deve vir ANTES de /:numeroPedido para evitar conflito de rotas
router.get('/list', authMiddleware, orderController.listOrders);

/**
 * @swagger
 * /order/{numeroPedido}:
 *   get:
 *     summary: Busca um pedido pelo número
 *     tags: [Pedidos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: numeroPedido
 *         required: true
 *         schema:
 *           type: string
 *         description: Número do pedido
 *     responses:
 *       200:
 *         description: Pedido encontrado
 *       401:
 *         description: Não autorizado
 *       404:
 *         description: Pedido não encontrado
 */
router.get('/:numeroPedido', authMiddleware, orderController.getOrderById);

/**
 * @swagger
 * /order/{numeroPedido}:
 *   put:
 *     summary: Atualiza um pedido pelo número
 *     tags: [Pedidos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: numeroPedido
 *         required: true
 *         schema:
 *           type: string
 *         description: Número do pedido a ser atualizado
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/OrderInput'
 *     responses:
 *       200:
 *         description: Pedido atualizado com sucesso
 *       400:
 *         description: Dados inválidos
 *       401:
 *         description: Não autorizado
 *       404:
 *         description: Pedido não encontrado
 */
router.put('/:numeroPedido', authMiddleware, validateOrder, orderController.updateOrder);

/**
 * @swagger
 * /order/{numeroPedido}:
 *   delete:
 *     summary: Deleta um pedido pelo número
 *     tags: [Pedidos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: numeroPedido
 *         required: true
 *         schema:
 *           type: string
 *         description: Número do pedido a ser deletado
 *     responses:
 *       200:
 *         description: Pedido deletado com sucesso
 *       401:
 *         description: Não autorizado
 *       404:
 *         description: Pedido não encontrado
 */
router.delete('/:numeroPedido', authMiddleware, orderController.deleteOrder);

module.exports = router;
