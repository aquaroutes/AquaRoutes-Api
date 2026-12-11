const jwt = require("jsonwebtoken");
const { enviarErro } = require("./erros");

function auth(req, res, next) {
  const cabecalho = req.headers.authorization;

  // Sem o cabeçalho "Bearer <token>": 401 TOKEN_AUSENTE
  if (!cabecalho || !cabecalho.startsWith("Bearer ")) {
    return enviarErro(res, 401, "TOKEN_AUSENTE", "Faça login para continuar.");
  }

  try {
    // Tira a palavra "Bearer " e confere o token com o JWT_SECRET do .env
    const token = cabecalho.slice(7);
    req.usuario = jwt.verify(token, process.env.JWT_SECRET); // { id, perfil, ... }
    next();
  } catch {
    // Token malformado, adulterado ou expirado: 401 TOKEN_INVALIDO
    return enviarErro(res, 401, "TOKEN_INVALIDO", "Sessão expirada. Entre novamente.");
  }
}

module.exports = { auth };