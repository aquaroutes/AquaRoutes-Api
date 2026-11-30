const express = require('express');
const app = express();

app.use(express.json());

app.get('/', (req, res) => {
    res.json({ api: 'AquaRoutes', versao: '1.0', status: 'online' });
});

app.get('/api/saude', (req, res) => {
    res.json({ ok: true });
});

module.exports = app;