require('dotenv').config();

const express = require('express');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./src/swagger');
const { initDatabase } = require('./src/entities/orderEntity');
const orderRoutes = require('./src/routes/orderRoutes');
const authRoutes = require('./src/routes/authRoutes');
const errorHandler = require('./src/middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware para parse do JSON
app.use(express.json());

// Documentação Swagger
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Rotas de autenticação (JWT)
app.use('/auth', authRoutes);

// Rotas de pedidos
app.use('/order', orderRoutes);

// Middleware global de tratamento de erros (deve ser o último)
app.use(errorHandler);

// Inicializa banco de dados e sobe o servidor
initDatabase()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Servidor rodando na porta ${PORT}`);
      console.log(`Documentação Swagger: http://localhost:${PORT}/api-docs`);
    });
  })
  .catch((err) => {
    console.error('Falha ao inicializar o banco de dados:', err.message);
    process.exit(1);
  });
