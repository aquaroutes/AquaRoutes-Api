require("dotenv").config();

const bcrypt = require("bcrypt");
const prisma = require("./prisma");

const usuarios = require("../../dados-demo/usuarios.json");
const pontos = require("../../dados-demo/pontos.json");
const coletas = require("../../dados-demo/coletas.json");
const historico = require("../../dados-demo/historico.json");

// Os JSON trazem datas sem fuso ("2026-12-02T11:00:00"). Guardamos o horário
// exatamente como está. A API precisa devolver do mesmo jeito
const hora = (texto) => {
  if (!texto) {
    throw new Error("Data não informada no JSON.");
  }

  return new Date(`${texto}Z`);
};

// Em historico, valorAnterior/valorNovo são colunas de texto: número vira texto.
const comoTexto = (valor) =>
  valor === null || valor === undefined ? null : String(valor);

async function main() {
  // 1 - Usuários (ids fixos do JSON; e-mail sempre em minúsculas)
  const idPorNome = {};
  for (const u of usuarios) {
    const email = u.email.toLowerCase();
    const senhaHash = await bcrypt.hash(u.senha, 10);
    const usuario = await prisma.usuario.upsert({
      where: { email },
      update: {},
      create: { id: u.id, nome: u.nome, email, senhaHash, perfil: u.perfil },
    });
    idPorNome[u.nome] = usuario.id;
  }

  // 2 - Pontos
  // "status" não é gravado: a API calcula pela última coleta
  // o banco coloca pendente automaticamente, e depois a API decide o status certo.
  for (const p of pontos) {
    const id = Number(p.id);
    await prisma.ponto.upsert({
      where: { id },
      update: {},
      create: {
        id,
        codigoPonto: p.codigoPonto,
        nome: p.nome,
        tipoReservatorio: p.tipoReservatorio ?? null,
        tipoAgua: p.tipoAgua,
        latitude: p.latitude,
        longitude: p.longitude,
        referencia: p.referencia ?? null,
      },
    });
  }

  // 3 - Coletas
  for (const c of coletas) {
    const usuarioId = idPorNome[c.responsavel];
    if (!usuarioId) {
      throw new Error(
        `Responsável não encontrado em usuarios.json: ${c.responsavel}`,
      );
    }
    const r = c.resultados ?? {};
    await prisma.coleta.upsert({
      where: { idCelular: c.idCelular },
      update: {},
      create: {
        idCelular: c.idCelular,
        codigoAmostra: c.codigoAmostra,
        pontoCodigo: c.pontoId,
        usuarioId,
        dataHora: hora(c.dataHora),
        tipoAgua: c.tipoAgua,
        observacoes: c.observacoes ?? null,
        cloroResidual: r.cloroResidual ?? null,
        ph: r.ph ?? null,
        turbidez: r.turbidez ?? null,
        temperatura: r.temperatura ?? null,
        municipioLocalidade: c.municipioLocalidade ?? null,
        sistemaAbastecimento: c.sistemaAbastecimento ?? null,
        setorAbastecimento: c.setorAbastecimento ?? null,
        endereco: c.endereco ?? null,
      },
    });
  }

  // 4 - Histórico: apaga só os eventos das amostras listadas e recria
  for (const h of historico) {
    await prisma.historico.deleteMany({
      where: { codigoAmostra: h.codigoAmostra },
    });
    for (const e of h.eventos) {
      const usuarioId = idPorNome[e.usuario];
      if (!usuarioId) {
        throw new Error(`Usuário do histórico não encontrado: ${e.usuario}`);
      }
      await prisma.historico.create({
        data: {
          codigoAmostra: h.codigoAmostra,
          dataHora: hora(e.dataHora),
          usuarioId,
          acao: e.acao,
          campo: e.campo ?? null,
          valorAnterior: comoTexto(e.valorAnterior),
          valorNovo: comoTexto(e.valorNovo),
        },
      });
    }
  }

  // 5 - Sequências: ids gravados à mão não avançam o autoincrement.
  // Sem isso, o próximo usuário criado pela API tenta o id 1 e dá conflito.
  await prisma.$queryRaw`SELECT setval(pg_get_serial_sequence('usuarios', 'id'), (SELECT MAX(id) FROM usuarios))`;
  await prisma.$queryRaw`SELECT setval(pg_get_serial_sequence('pontos', 'id'), (SELECT MAX(id) FROM pontos))`;

  console.log("Seed concluído: usuários, pontos, coletas e histórico.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
