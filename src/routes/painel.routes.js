const express = require("express");
const { auth } = require("../middlewares/auth");
const { soGestor } = require("../middlewares/permissoes");
const { indicadores } = require("../controllers/painel.controller");

const router = express.Router();

// Painel só para o gestor: primeiro confere o token (auth), depois o perfil (soGestor)
router.get("/indicadores", auth, soGestor, indicadores);

module.exports = router;