// Testes das permissões e dos erros da API 
// Para rodar: npm test
//
// Os testes não precisam do banco de dados. Para o login, o Prisma
// é substituído por um falso

// Chave usada só nos testes para assinar e conferir os tokens.
// Não é a chave real: a real fica no arquivo .env.
process.env.JWT_SECRET = "chave-de-teste";

// Libera o endereço do front de desenvolvimento no CORS.
process.env.CORS_ORIGENS = "http://localhost:5173";

const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const jwt = require("jsonwebtoken");

// Troca o arquivo do Prisma por um falso, antes de carregar o app.
// Assim o app não tenta conectar no banco durante o teste.
const caminhoPrisma = path.resolve(__dirname, "../src/database/prisma.js");
require.cache[caminhoPrisma] = {
  id: caminhoPrisma, filename: caminhoPrisma, loaded: true,
  exports: { usuario: { findUnique: async () => null } },
};

// Só carrega o app depois de preparar a chave e o falso do Prisma.
const app = require("../app");

let servidor, base;

// Antes dos testes: liga o servidor em uma porta livre.
before(() => new Promise((ok) => {
  servidor = app.listen(0, () => {
    base = `http://localhost:${servidor.address().port}`;
    ok();
  });
}));

// Depois dos testes: desliga o servidor.
after(() => new Promise((ok) => servidor.close(ok)));

// Cria um token válido para o perfil dado, como o login faria.
const tokenDe = (perfil, id = 1) =>
  jwt.sign({ id, perfil }, process.env.JWT_SECRET, { expiresIn: "8h" });

// Envia uma requisição e devolve o status e o corpo em objeto.
// Use "token" para mandar o cabeçalho de autorização.
// Use "cru" para mandar um texto que não é JSON.
async function chamar(metodo, rota, { token, corpo, cru } = {}) {
  const cabecalhos = { "Content-Type": "application/json" };
  if (token) cabecalhos.Authorization = `Bearer ${token}`;

  const r = await fetch(base + rota, {
    method: metodo,
    headers: cabecalhos,
    body: cru ?? (corpo === undefined ? undefined : JSON.stringify(corpo)),
  });

  const texto = await r.text();
  return { status: r.status, corpo: texto ? JSON.parse(texto) : null };
}

// Rota pública: responde sem token.
test("saúde responde sem token", async () => {
  const r = await chamar("GET", "/api/saude");
  assert.equal(r.status, 200);
  assert.deepEqual(r.corpo, { ok: true });
});

// Sem o cabeçalho Authorization, a API recusa com TOKEN_AUSENTE.
test("painel sem token: 401 TOKEN_AUSENTE", async () => {
  const r = await chamar("GET", "/api/painel/indicadores");
  assert.equal(r.status, 401);
  assert.equal(r.corpo.codigo, "TOKEN_AUSENTE");
});

// Um texto qualquer no lugar do token não é um JWT válido.
test("painel com token malformado: 401 TOKEN_INVALIDO", async () => {
  const r = await chamar("GET", "/api/painel/indicadores", { token: "nao.e.um.token" });
  assert.equal(r.status, 401);
  assert.equal(r.corpo.codigo, "TOKEN_INVALIDO");
});

// Um token assinado com outra chave é falso e deve ser recusado.
test("painel com token assinado com outro segredo: 401 TOKEN_INVALIDO", async () => {
  const falso = jwt.sign({ id: 3, perfil: "gestor" }, "outro-segredo");
  const r = await chamar("GET", "/api/painel/indicadores", { token: falso });
  assert.equal(r.status, 401);
  assert.equal(r.corpo.codigo, "TOKEN_INVALIDO");
});

// Token válido de funcionário: passa do login, mas não pode ver o painel.
test("funcionário no painel: 403 PERMISSAO_NEGADA", async () => {
  const r = await chamar("GET", "/api/painel/indicadores", { token: tokenDe("funcionario", 1) });
  assert.equal(r.status, 403);
  assert.equal(r.corpo.codigo, "PERMISSAO_NEGADA");
});

// Token de gestora: passa pelas duas barreiras.
test("gestor no painel passa da permissão (501 até a Pessoa 1 implementar)", async () => {
  const r = await chamar("GET", "/api/painel/indicadores", { token: tokenDe("gestor", 3) });
  assert.equal(r.status, 501);
  assert.equal(r.corpo.codigo, "NAO_IMPLEMENTADO");
});

// Login sem e-mail: a validação recusa com 400, e não com erro interno (500).
test("login sem e-mail: 400 CAMPO_OBRIGATORIO (e não 500)", async () => {
  const r = await chamar("POST", "/api/auth/login", { corpo: { senha: "x" } });
  assert.equal(r.status, 400);
  assert.equal(r.corpo.codigo, "CAMPO_OBRIGATORIO");
});

// E-mail sem formato válido (sem @ e sem domínio).
test("login com e-mail inválido: 400 VALOR_INVALIDO", async () => {
  const r = await chamar("POST", "/api/auth/login", { corpo: { email: "abc", senha: "x" } });
  assert.equal(r.status, 400);
  assert.equal(r.corpo.codigo, "VALOR_INVALIDO");
});

// E-mail bem formado, mas que não existe. O falso do Prisma devolve null.
test("login com usuário inexistente: 401 CREDENCIAIS_INVALIDAS", async () => {
  const r = await chamar("POST", "/api/auth/login", { corpo: { email: "ninguem@aquaroutes.demo", senha: "x" } });
  assert.equal(r.status, 401);
  assert.equal(r.corpo.codigo, "CREDENCIAIS_INVALIDAS");
});

// Corpo que não é JSON: o Express recusa e a API responde 400.
test("JSON quebrado: 400 CORPO_INVALIDO", async () => {
  const r = await chamar("POST", "/api/auth/login", { cru: "{isto nao e json" });
  assert.equal(r.status, 400);
  assert.equal(r.corpo.codigo, "CORPO_INVALIDO");
});

// Endereço que não existe: 404.
test("rota inexistente: 404 ROTA_NAO_EXISTE", async () => {
  const r = await chamar("GET", "/api/nao-existe");
  assert.equal(r.status, 404);
  assert.equal(r.corpo.codigo, "ROTA_NAO_EXISTE");
});