require("dotenv").config(); 

const bcrypt = require("bcrypt");
const prisma = require("./prisma");

const usuarios = require("../../dados-demo/usuarios.json");
const pontos = require("../../dados-demo/pontos.json");
const coletas = require("../../dados-demo/coletas.json");
const historico = require("../../dados-demo/historico.json");

async function main() {
  // 1 - Usuários (senha vira senhaHash; e-mail sempre em minúsculas)
  const idPorNome = {};
  for (const u of usuarios) {
    const email = u.email.toLowerCase();
    const senhaHash = await bcrypt.hash(u.senha, 10);
    await prisma.usuario.upsert({
      where: { email },
      update: {},
      create: { id: u.id, nome: u.nome, email, senhaHash, perfil: u.perfil },
    });
    idPorNome[u.nome] = u.id;
  }

  // 2 - Pontos 
  for (const p of pontos) {
    await prisma.ponto.upsert({
      where: { id: p.id },
      update: {},
      create: {
        id: p.id,
        nome: p.nome,
        tipoAgua: p.tipoAgua,
        latitude: p.latitude,
        longitude: p.longitude,
        referencia: p.referencia ?? null,
        status: p.status ?? "pendente",
      },
    });
  }

  // 3 - Coletas 
  for (const c of coletas) {
    const usuarioId = idPorNome[c.responsavel];
    if (!usuarioId) {
      throw new Error(`Responsável não encontrado em usuarios.json: ${c.responsavel}`);
    }
    await prisma.coleta.upsert({
      where: { idCelular: c.idCelular },
      update: {},
      create: {
        idCelular: c.idCelular,
        codigoAmostra: c.codigoAmostra,
        pontoId: c.pontoId,
        usuarioId,
        dataHora: new Date(c.dataHora),
        tipoAgua: c.tipoAgua,
        observacoes: c.observacoes ?? null,
        resultados: c.resultados ?? undefined,
      },
    });
  }

  // 4 - Histórico Apaga só os eventos das amostras
  for (const h of historico) {
    await prisma.historico.deleteMany({
      where: { codigoAmostra: h.codigoAmostra },
    });
    for (const e of h.eventos) {
      await prisma.historico.create({
        data: {
          codigoAmostra: h.codigoAmostra,
          dataHora: new Date(e.dataHora),
          usuarioId: idPorNome[e.usuario],
          acao: e.acao,
          campo: e.campo ?? null,
          valorAnterior: e.valorAnterior ?? undefined,
          valorNovo: e.valorNovo ?? undefined,
        },
      });
    }
  }

  console.log("Seed concluído: usuários, pontos, coletas e histórico.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());