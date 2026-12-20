const express = require("express");
const cors = require("cors");
const { rotaNaoExiste, erroGeral } = require("./src/middlewares/erros");

const app = express();

const origensPermitidas = (process.env.CORS_ORIGENS || "http://localhost:5173")
  .split(",")
  .map((origem) => origem.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origem, callback) {
      if (!origem || origensPermitidas.includes(origem)) return callback(null, true);
      return callback(null, false);
    },
  }),
);
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ api: "AquaRoutes", versao: "1.0", status: "online" });
});

app.get("/api/saude", (req, res) => {
  res.json({ ok: true });
});

const authRoutes = require("./src/routes/auth.routes");
app.use("/api/auth", authRoutes);

const painelRoutes = require("./src/routes/painel.routes");
app.use("/api/painel", painelRoutes);

// Depois de todas as rotas⚠️
app.use(rotaNaoExiste);


app.use(erroGeral);
module.exports = app;
