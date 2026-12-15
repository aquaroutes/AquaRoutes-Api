const { ErroApi } = require("./erros");

// Confere somente o formato básico (algo@algo.algo, sem espaços).
const FORMATO_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Lê o corpo da requisição. Se não for um objeto JSON, lança CORPO_INVALIDO.
function corpoDaRequisicao(req) {
  const corpo = req.body ?? {};
  if (typeof corpo !== "object" || Array.isArray(corpo)) {
    throw new ErroApi(
      400,
      "CORPO_INVALIDO",
      "Não foi possível ler os dados enviados.",
    );
  }
  return corpo;
}

// Lê um campo de texto obrigatório. Remove espaços das pontas, exceto quando aparar é false (senha).
function texto(corpo, campo, { max = 255, aparar = true } = {}) {
  const valor = corpo[campo];
  const vazio =
    valor === undefined ||
    valor === null ||
    (typeof valor === "string" && valor.trim() === "");
  if (vazio) {
    throw new ErroApi(400, "CAMPO_OBRIGATORIO", `Preencha o campo ${campo}.`);
  }
  if (typeof valor !== "string" || valor.length > max) {
    throw new ErroApi(400, "VALOR_INVALIDO", `O campo ${campo} está inválido.`);
  }
  return aparar ? valor.trim() : valor;
}

// Lê o e-mail: aplica as regras de texto e de formato, e devolve em minúsculas.
function email(corpo) {
  const valor = texto(corpo, "email", { max: 254 });
  if (!FORMATO_EMAIL.test(valor)) {
    throw new ErroApi(400, "VALOR_INVALIDO", "O campo email está inválido.");
  }
  return valor.toLowerCase();
}

// Lê um número obrigatório dentro do intervalo [min, max]. Ex.: latitude entre -90 e 90.
function numero(corpo, campo, { min, max }) {
  const valor = corpo[campo];
  if (valor === undefined || valor === null || valor === "") {
    throw new ErroApi(400, "CAMPO_OBRIGATORIO", `Preencha o campo ${campo}.`);
  }
  if (
    typeof valor !== "number" ||
    !Number.isFinite(valor) ||
    valor < min ||
    valor > max
  ) {
    throw new ErroApi(400, "VALOR_INVALIDO", `O campo ${campo} está inválido.`);
  }
  return valor;
}

module.exports = { corpoDaRequisicao, texto, email, numero };
