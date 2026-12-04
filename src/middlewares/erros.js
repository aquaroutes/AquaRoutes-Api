function rotaNaoExiste(req, res) {
  res.status(404).json({
    codigo: 'ROTA_NAO_EXISTE',
    erro: 'Rota não encontrada.',
  });
}

// Erro inesperado: 
function erroGeral(err, req, res, next) {
  console.error(err);

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({
      codigo: 'CORPO_INVALIDO',
      erro: 'Não foi possível ler os dados enviados.',
    });
  }

  res.status(500).json({
    codigo: 'ERRO_INTERNO',
    erro: 'Algo deu errado. Tente novamente.',
  });
}

// Auxiliar para as rotas enviarem erros no mesmo formato
function enviarErro(res, status, codigo, erro) {
  return res.status(status).json({ codigo, erro });
}

module.exports = { rotaNaoExiste, erroGeral, enviarErro };