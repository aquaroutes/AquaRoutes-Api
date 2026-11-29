// server.js — servidor Express básico
const express = require('express');
const app = express();
const PORTA = 3000;
// Middleware para ler body JSON (POST, PUT, DELETE)
app.use(express.json());
// Primeira rota GET
app.get('/', (req, res) => {
    res.json({ api: 'AquaRoutes', versao: '1.0', status: 'online' });
});
// Iniciar o servidor
app.listen(PORTA, () => {
    console.log(`Servidor rodando em http://localhost:${PORTA}`);
});