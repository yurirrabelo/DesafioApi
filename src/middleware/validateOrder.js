/**
 * Middleware de validação do corpo da requisição de pedido.
 * Verifica se os campos obrigatórios estão presentes e com tipos corretos.
 *
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
const validateOrder = (req, res, next) => {
  const { numeroPedido, valorTotal, dataCriacao, items } = req.body;
  const errors = [];

  // Valida numeroPedido
  if (!numeroPedido || typeof numeroPedido !== 'string' || numeroPedido.trim() === '') {
    errors.push('O campo "numeroPedido" é obrigatório e deve ser uma string não vazia.');
  }

  // Valida valorTotal
  if (valorTotal === undefined || valorTotal === null || typeof valorTotal !== 'number' || valorTotal < 0) {
    errors.push('O campo "valorTotal" é obrigatório e deve ser um número não negativo.');
  }

  // Valida dataCriacao
  if (!dataCriacao || isNaN(Date.parse(dataCriacao))) {
    errors.push('O campo "dataCriacao" é obrigatório e deve ser uma data válida no formato ISO 8601.');
  }

  // Valida items
  if (!Array.isArray(items) || items.length === 0) {
    errors.push('O campo "items" é obrigatório e deve ser um array com ao menos um item.');
  } else {
    items.forEach((item, index) => {
      if (!item.idItem || (typeof item.idItem !== 'string' && typeof item.idItem !== 'number')) {
        errors.push(`items[${index}]: o campo "idItem" é obrigatório.`);
      }
      if (item.quantidadeItem === undefined || typeof item.quantidadeItem !== 'number' || item.quantidadeItem <= 0) {
        errors.push(`items[${index}]: o campo "quantidadeItem" é obrigatório e deve ser um número positivo.`);
      }
      if (item.valorItem === undefined || typeof item.valorItem !== 'number') {
        errors.push(`items[${index}]: o campo "valorItem" é obrigatório e deve ser um número.`);
      }
    });
  }

  if (errors.length > 0) {
    return res.status(400).json({
      error: 'Dados inválidos',
      messages: errors,
    });
  }

  next();
};

module.exports = validateOrder;
