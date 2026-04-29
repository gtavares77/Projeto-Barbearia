const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Caminho do banco de dados
const dbPath = path.join(__dirname, 'barbearia.db');

// Criar conexão com o banco
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Erro ao conectar ao banco de dados:', err.message);
  } else {
    console.log('Conectado ao banco de dados SQLite.');
    initializeDatabase();
  }
});

// Inicializar tabelas
function initializeDatabase() {
  // Tabela de serviços
  db.run(`
    CREATE TABLE IF NOT EXISTS servicos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      duracao_minutos INTEGER NOT NULL,
      preco DECIMAL(10,2) DEFAULT 0
    )
  `);

  // Tabela de agendamentos
  db.run(`
    CREATE TABLE IF NOT EXISTS agendamentos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      cliente_nome TEXT NOT NULL,
      cliente_telefone TEXT NOT NULL,
      servico_id INTEGER NOT NULL,
      data TEXT NOT NULL,
      hora TEXT NOT NULL,
      status TEXT DEFAULT 'pendente',
      notas TEXT,
      criado_em DATETIME DEFAULT CURRENT_TIMESTAMP,
      atualizado_em DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (servico_id) REFERENCES servicos (id)
    )
  `);

  // Tabela de avaliações
  db.run(`
    CREATE TABLE IF NOT EXISTS avaliacoes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      cliente_nome TEXT NOT NULL,
      servico_nome TEXT NOT NULL,
      estrelas INTEGER NOT NULL CHECK (estrelas >= 1 AND estrelas <= 5),
      comentario TEXT,
      criado_em DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Inserir serviços padrão se não existirem
  db.get("SELECT COUNT(*) as count FROM servicos", [], (err, row) => {
    if (err) {
      console.error('Erro ao verificar serviços:', err.message);
    } else if (row.count === 0) {
      const servicos = [
        ['Corte Disfarçado', 30, 25.00],
        ['Corte Social', 30, 20.00],
        ['Barba', 30, 15.00],
        ['Corte + Barba', 60, 35.00]
      ];

      const stmt = db.prepare("INSERT INTO servicos (nome, duracao_minutos, preco) VALUES (?, ?, ?)");
      servicos.forEach(servico => {
        stmt.run(servico);
      });
      stmt.finalize();
      console.log('Serviços padrão inseridos.');
    }
  });
}

module.exports = db;