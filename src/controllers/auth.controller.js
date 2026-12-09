require("dotenv").config();
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const prisma = require("../database/prisma");

async function login(req, res, next) {
  try {
    const { email, senha } = req.body;

    if (!email) {
      return res
        .status(400)
        .json({ codigo: "CAMPO_OBRIGATORIO", erro: "Preencha o campo email." });
    }
    if (!senha) {
      return res
        .status(400)
        .json({ codigo: "CAMPO_OBRIGATORIO", erro: "Preencha o campo senha." });
    }

    // Mesmo tratamento do seed: e-mail sempre em minúsculas
    const usuario = await prisma.usuario.findUnique({
      where: { email: email.toLowerCase() },
    });

    // Confere a senha só se o usuário existir
    const senhaOk = usuario && (await bcrypt.compare(senha, usuario.senhaHash));

    if (!senhaOk) {
      return res.status(401).json({
        codigo: "CREDENCIAIS_INVALIDAS",
        erro: "E-mail ou senha incorretos.",
      });
    }

    const token = jwt.sign(
      { id: usuario.id, perfil: usuario.perfil },
      process.env.JWT_SECRET,
      { expiresIn: "8h" },
    );

    res.json({
      token,
      usuario: { id: usuario.id, nome: usuario.nome, perfil: usuario.perfil },
    });
  } catch (e) {
    next(e);
  }
}

module.exports = { login };
