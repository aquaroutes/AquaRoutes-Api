// Modelo de rota protegida. Copie este padrão para cada rota nova.
const express = require("express");
const { auth } = require("../middlewares/auth");
const { soGestor } = require("../middlewares/permissoes");

const router = express.Router();

// Rota para qualquer usuário logado: só o token
// router.get("/", auth, listar);

// Rota só para gestor: token e perfil
// router.post("/", auth, soGestor, criar);

module.exports = router;