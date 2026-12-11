const { enviarErro } = require("./erros");

function soGestor(req, res, next) {
  if (req.usuario?.perfil !== "gestor") {
    return enviarErro(
      res,
      403,
      "PERMISSAO_NEGADA",
      "Você não tem permissão para esta ação.",
    );
  }
  next();
}

module.exports = { soGestor };
