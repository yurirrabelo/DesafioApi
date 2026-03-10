const jwt = require("jsonwebtoken");

/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
const authMiddleware = (req, res, next) => {
  const authHeader = req.headers["authorization"];

  if (!authHeader) {
    return res.status(401).json({
      error: "Não autorizado",
      message:
        'Token de autenticação não fornecido. Inclua o header "Authorization: Bearer <token>".',
    });
  }

  const parts = authHeader.split(" ");
  if (parts.length !== 2 || parts[0].toLowerCase() !== "bearer") {
    return res.status(401).json({
      error: "Não autorizado",
      message:
        'Formato do token inválido. Use "Authorization: Bearer <token>".',
    });
  }

  const token = parts[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      return res.status(401).json({
        error: "Token expirado",
        message: "Seu token expirou. Faça login novamente.",
      });
    }
    return res.status(401).json({
      error: "Token inválido",
      message: "O token fornecido é inválido.",
    });
  }
};

module.exports = authMiddleware;
