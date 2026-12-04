const express = require("express");
const cors = require("cors");
const { rotaNaoExiste, erroGeral } = require("./src/middlewares/erros");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ api: "AquaRoutes", versao: "1.0", status: "online" });
});

app.get("/api/saude", (req, res) => {
  res.json({ ok: true });
});
// Depois de todas as rotas⚠️
app.use(rotaNaoExiste);

// Por último:
app.use(erroGeral);
module.exports = app;
