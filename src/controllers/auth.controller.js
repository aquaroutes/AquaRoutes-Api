require("dotenv").config();
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const prisma = require("../database/prisma");

const { corpoDaRequisicao, email, texto } = require("../middlewares/validacao");
const { usuarioPublico } = require("../utils/usuario");

async function login(req, res, next) {
  try {
    const corpo = corpoDaRequisicao(req);
    const emailLimpo = email(corpo);
    // Senha sem aparar espaços; limite evita senhas gigantes no bcrypt
    const senha = texto(corpo, "senha", { max: 128, aparar: false });

    // Mesmo tratamento do seed: e-mail sempre em minúsculas
    const usuario = await prisma.usuario.findUnique({
      where: { email: emailLimpo },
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

    // senhaHash nunca sai nesta resposta: usuarioPublico devolve só id, nome e perfil
    res.json({ token, usuario: usuarioPublico(usuario) });
  } catch (e) {
    next(e);
  }
}

module.exports = { login };
