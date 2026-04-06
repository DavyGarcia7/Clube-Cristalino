const { Pool } = require("pg");

const pool = new Pool({
  host: "localhost",
  user: "postgres",
  password: "Lego462$", 
  database: "Cristalino",
  port: 5450, 
});

// Teste de conexão imediato para ajudar no diagnóstico
pool.connect((err, client, release) => {
  if (err) {
    return console.error('❌ Erro ao conectar ao banco de dados:', err.stack);
  }
  console.log('✅ Conexão com o banco de dados estabelecida com sucesso!');
  release();
});

module.exports = pool;