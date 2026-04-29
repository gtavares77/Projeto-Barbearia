const express = require('express');
const router = express.Router();
const db = require('../db');
const config = require('../config');

// Middleware de autenticação simples
function authenticateAdmin(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Token de autenticação necessário' });
  }

  const token = authHeader.substring(7); // Remove 'Bearer '

  if (token !== config.adminPassword) {
    return res.status(401).json({ error: 'Token inválido' });
  }

  next();
}

// POST /api/admin/login - Login do admin
router.post('/login', (req, res) => {
  const { password } = req.body;

  if (password === config.adminPassword) {
    res.json({
      token: config.adminPassword,
      message: 'Login realizado com sucesso'
    });
  } else {
    res.status(401).json({ error: 'Senha incorreta' });
  }
});

// GET /api/admin/agendamentos - Listar todos os agendamentos (protegido)
router.get('/agendamentos', authenticateAdmin, (req, res) => {
  const sql = `
    SELECT a.*, s.nome as servico_nome, s.duracao_minutos, s.preco
    FROM agendamentos a
    LEFT JOIN servicos s ON a.servico_id = s.id
    ORDER BY a.data DESC, a.hora DESC
  `;

  db.all(sql, [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

// GET /api/admin/agendamentos/:id - Detalhes de um agendamento
router.get('/agendamentos/:id', authenticateAdmin, (req, res) => {
  const { id } = req.params;

  const sql = `
    SELECT a.*, s.nome as servico_nome, s.duracao_minutos, s.preco
    FROM agendamentos a
    LEFT JOIN servicos s ON a.servico_id = s.id
    WHERE a.id = ?
  `;

  db.get(sql, [id], (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (!row) {
      return res.status(404).json({ error: 'Agendamento não encontrado' });
    }

    res.json(row);
  });
});

// PATCH /api/admin/agendamentos/:id - Atualizar agendamento
router.patch('/agendamentos/:id', authenticateAdmin, (req, res) => {
  const { id } = req.params;
  const { status, notas } = req.body;

  let sql = "UPDATE agendamentos SET atualizado_em = CURRENT_TIMESTAMP";
  const params = [];

  if (status !== undefined) {
    sql += ", status = ?";
    params.push(status);
  }

  if (notas !== undefined) {
    sql += ", notas = ?";
    params.push(notas);
  }

  sql += " WHERE id = ?";
  params.push(id);

  db.run(sql, params, function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (this.changes === 0) {
      return res.status(404).json({ error: 'Agendamento não encontrado' });
    }

    res.json({ message: 'Agendamento atualizado com sucesso' });
  });
});

// GET /api/admin/estatisticas - Estatísticas básicas
router.get('/estatisticas', authenticateAdmin, (req, res) => {
  const hoje = new Date().toISOString().split('T')[0];

  // Agendamentos de hoje
  db.get("SELECT COUNT(*) as hoje FROM agendamentos WHERE data = ? AND status != 'cancelado'", [hoje], (err, hojeRow) => {
    if (err) return res.status(500).json({ error: err.message });

    // Total de agendamentos
    db.get("SELECT COUNT(*) as total FROM agendamentos WHERE status != 'cancelado'", [], (err, totalRow) => {
      if (err) return res.status(500).json({ error: err.message });

      // Serviços mais populares
      db.all(`
        SELECT s.nome, COUNT(a.id) as quantidade
        FROM agendamentos a
        LEFT JOIN servicos s ON a.servico_id = s.id
        WHERE a.status != 'cancelado'
        GROUP BY s.id, s.nome
        ORDER BY quantidade DESC
        LIMIT 3
      `, [], (err, servicosRow) => {
        if (err) return res.status(500).json({ error: err.message });

        res.json({
          agendamentosHoje: hojeRow.hoje,
          totalAgendamentos: totalRow.total,
          servicosPopulares: servicosRow
        });
      });
    });
  });
});

module.exports = router;