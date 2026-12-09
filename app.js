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

const authRoutes = require("./src/routes/auth.routes");
app.use("/api/auth", authRoutes);

// Depois de todas as rotas⚠️
app.use(rotaNaoExiste);


app.use(erroGeral);
module.exports = app;
