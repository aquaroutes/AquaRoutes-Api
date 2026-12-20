const { Prisma } = require("@prisma/client");

// Erro que a própria API prevê, como esquecer um campo obrigatório.
// Carrega o status HTTP, o código do contrato e a mensagem para a tela.
class ErroApi extends Error {
  constructor(status, codigo, mensagem) {
    super(mensagem);
    this.status = status;
    this.codigo = codigo;
  }
}
// Responde sempre no formato { codigo, erro }
function enviarErro(res, status, codigo, erro) {
  return res.status(status).json({ codigo, erro });
}

function rotaNaoExiste(req, res) {
  return enviarErro(res, 404, "ROTA_NAO_EXISTE", "Rota não encontrada.");
}

//pega qualquer erro que não foi tratado antes
function erroGeral(err, req, res, next) {
  console.error(err);

  // Erro previsto pela própria API (validação): usa o status e o código dele
  if (err instanceof ErroApi) {
    return enviarErro(res, err.status, err.codigo, err.message);
  }
  // Se a resposta já começou a sair, não dá para responder de novo
  if (res.headersSent) return next(err);

  // JSON malformado no corpo da requisição
  if (err.type === "entity.parse.failed") {
    return enviarErro(
      res,
      400,
      "CORPO_INVALIDO",
      "Não foi possível ler os dados enviados.",
    );
  }

  // Token que passou sem o middleware auth (rede de segurança)
  if (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError") {
    return enviarErro(
      res,
      401,
      "TOKEN_INVALIDO",
      "Sessão expirada. Entre novamente.",
    );
  }

  // Erro conhecido do Prisma: chave estrangeira não encontrada
  if (
    err instanceof Prisma.PrismaClientKnownRequestError &&
    err.code === "P2003"
  ) {
    return enviarErro(
      res,
      404,
      "PONTO_NAO_EXISTE",
      "O ponto informado não existe.",
    );
  }

  return enviarErro(
    res,
    500,
    "ERRO_INTERNO",
    "Algo deu errado. Tente novamente.",
  );
}

module.exports = { ErroApi, rotaNaoExiste, erroGeral, enviarErro };
