const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");

/**
 * Como é mockado fiz um usuário padrão para apresentação
 */
const ADMIN_USER = process.env.ADMIN_USER || "admin";
const ADMIN_PASSWORD_HASH = bcrypt.hashSync(
  process.env.ADMIN_PASSWORD || "admin123",
  10,
);

// POST /auth/login

/**
 * Autentica o usuário e retorna um token JWT.
 *
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
const login = async (req, res, next) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        error: "Dados inválidos",
        message: 'Os campos "username" e "password" são obrigatórios.',
      });
    }

    // Valida credenciais
    const isValidUser = username === ADMIN_USER;
    const isValidPassword = bcrypt.compareSync(password, ADMIN_PASSWORD_HASH);

    if (!isValidUser || !isValidPassword) {
      return res.status(401).json({
        error: "Não autorizado",
        message: "Credenciais inválidas.",
      });
    }

    // Gera o token JWT
    const token = jwt.sign({ username }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || "1h",
    });

    return res.status(200).json({
      message: "Login realizado com sucesso.",
      token,
      expiresIn: process.env.JWT_EXPIRES_IN || "1h",
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { login };
