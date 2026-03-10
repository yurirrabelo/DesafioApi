/**
 * @param {Error} err - Objeto de erro
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
const errorHandler = (err, req, res, next) => {
  console.error(`[ERRO] ${err.message}`);

  // Erro de violação de chave única (pedido duplicado)
  if (err.code === "23505") {
    return res.status(409).json({
      error: "Conflito",
      message: "Já existe um pedido com esse número.",
    });
  }

  // Erro de violação de chave estrangeira
  if (err.code === "23503") {
    return res.status(400).json({
      error: "Referência inválida",
      message: "O pedido referenciado não existe.",
    });
  }

  // Erro de sintaxe no JSON do body
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({
      error: "JSON inválido",
      message: "O corpo da requisição contém JSON malformado.",
    });
  }

  // Erro genérico interno
  return res.status(500).json({
    error: "Erro interno do servidor",
    message: err.message || "Ocorreu um erro inesperado.",
  });
};

module.exports = errorHandler;
