// Placeholder da Pessoa 1. O cálculo do painel ainda não foi escrito, mas a rota já está protegida
// (token e perfil gestor) e precisa de uma função para existir. Responde 501 até a implementação real.
// Quando a Pessoa 1 escrever o cálculo, esta função é substituída e o 501 deixa de existir.
function indicadores(req, res) {
  res
    .status(501)
    .json({
      codigo: "NAO_IMPLEMENTADO",
      erro: "Painel ainda não implementado.",
    });
}
module.exports = { indicadores };