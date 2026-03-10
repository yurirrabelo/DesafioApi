const swaggerJsdoc = require('swagger-jsdoc');

/**
 * Configuração do Swagger/OpenAPI para documentação automática da API.
 * Acesse http://localhost:3000/api-docs após iniciar o servidor.
 */
const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Orders API',
      version: '1.0.0',
      description: 'API para gerenciamento de pedidos com autenticação JWT.',
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Servidor de desenvolvimento',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas: {
        // Schema do item de entrada (payload recebido)
        ItemInput: {
          type: 'object',
          required: ['idItem', 'quantidadeItem', 'valorItem'],
          properties: {
            idItem: {
              type: 'string',
              example: '2434',
              description: 'Identificador do produto',
            },
            quantidadeItem: {
              type: 'number',
              example: 1,
              description: 'Quantidade do item',
            },
            valorItem: {
              type: 'number',
              example: 1000,
              description: 'Valor unitário do item',
            },
          },
        },
        // Schema do pedido de entrada (payload recebido)
        OrderInput: {
          type: 'object',
          required: ['numeroPedido', 'valorTotal', 'dataCriacao', 'items'],
          properties: {
            numeroPedido: {
              type: 'string',
              example: 'v10089015vdb-01',
              description: 'Número único do pedido',
            },
            valorTotal: {
              type: 'number',
              example: 10000,
              description: 'Valor total do pedido',
            },
            dataCriacao: {
              type: 'string',
              format: 'date-time',
              example: '2023-07-19T12:24:11.5299601+00:00',
              description: 'Data de criação do pedido (ISO 8601)',
            },
            items: {
              type: 'array',
              items: { $ref: '#/components/schemas/ItemInput' },
            },
          },
        },
        // Schema do item armazenado no banco
        ItemDB: {
          type: 'object',
          properties: {
            productId: { type: 'integer', example: 2434 },
            quantity: { type: 'integer', example: 1 },
            price: { type: 'number', example: 1000 },
          },
        },
        // Schema do pedido armazenado no banco
        OrderDB: {
          type: 'object',
          properties: {
            orderId: { type: 'string', example: 'v10089015vdb-01' },
            value: { type: 'number', example: 10000 },
            creationDate: { type: 'string', format: 'date-time' },
            items: {
              type: 'array',
              items: { $ref: '#/components/schemas/ItemDB' },
            },
          },
        },
      },
    },
  },
  // Arquivos que contêm anotações JSDoc do Swagger
  apis: ['./src/routes/*.js'],
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
