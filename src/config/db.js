const { Pool, types } = require('pg');

// Converte NUMERIC (tipo 1700 do Postgres) de texto para número.
types.setTypeParser(1700, (valor) => parseFloat(valor));

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

module.exports = pool;