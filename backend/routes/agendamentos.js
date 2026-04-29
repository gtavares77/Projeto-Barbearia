const express = require('express');
const router = express.Router();
const db = require('../db');
const config = require('../config');

// Função para gerar horários disponíveis
function gerarHorariosDisponiveis(data, servicoId) {
  const horarios = [];
  const { abertura, fechamento, pausaInicio, pausaFim, intervaloMinutos } = config.horarios;

  for (let hora = abertura; hora < fechamento; hora += intervaloMinutos / 60) {
    // Pular horário de almoço
    if (hora >= pausaInicio && hora < pausaFim) continue;

    const horaFormatada = `${Math.floor(hora).toString().padStart(2, '0')}:${((hora % 1) * 60).toString().padStart(2, '0')}`;
    horarios.push(horaFormatada);
  }

  return horarios;
}

// GET /api/servicos - Listar todos os serviços
router.get('/servicos', (req, res) => {
  db.all("SELECT * FROM servicos ORDER BY nome", [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

// GET /api/horarios-disponiveis - Horários disponíveis para uma data e serviço
router.get('/horarios-disponiveis', (req, res) => {
  const { data, servico } = req.query;

  if (!data || !servico) {
    return res.status(400).json({ error: 'Data e serviço são obrigatórios' });
  }

  // Buscar agendamentos existentes para esta data
  db.all("SELECT hora FROM agendamentos WHERE data = ? AND status != 'cancelado'", [data], (err, agendamentos) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    const horariosOcupados = agendamentos.map(a => a.hora);
    const todosHorarios = gerarHorariosDisponiveis(data, servico);
    const horariosDisponiveis = todosHorarios.filter(h => !horariosOcupados.includes(h));

    res.json(horariosDisponiveis);
  });
});

// POST /api/agendamentos - Criar novo agendamento
router.post('/agendamentos', (req, res) => {
  const { cliente_nome, cliente_telefone, servico_id, data, hora } = req.body;

  if (!cliente_nome || !cliente_telefone || !servico_id || !data || !hora) {
    return res.status(400).json({ error: 'Todos os campos são obrigatórios' });
  }

  // Verificar se horário ainda está disponível
  db.get("SELECT COUNT(*) as count FROM agendamentos WHERE data = ? AND hora = ? AND status != 'cancelado'", [data, hora], (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (row.count > 0) {
      return res.status(409).json({ error: 'Horário já ocupado' });
    }

    // Inserir agendamento
    const sql = "INSERT INTO agendamentos (cliente_nome, cliente_telefone, servico_id, data, hora) VALUES (?, ?, ?, ?, ?)";
    db.run(sql, [cliente_nome, cliente_telefone, servico_id, data, hora], function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      res.json({
        id: this.lastID,
        message: 'Agendamento criado com sucesso',
        agendamento: {
          id: this.lastID,
          cliente_nome,
          cliente_telefone,
          servico_id,
          data,
          hora
        }
      });
    });
  });
});

// PUT /api/agendamentos/:id - Editar agendamento
router.put('/agendamentos/:id', (req, res) => {
  const { id } = req.params;
  const { cliente_nome, cliente_telefone, servico_id, data, hora } = req.body;

  const sql = "UPDATE agendamentos SET cliente_nome = ?, cliente_telefone = ?, servico_id = ?, data = ?, hora = ?, atualizado_em = CURRENT_TIMESTAMP WHERE id = ?";
  db.run(sql, [cliente_nome, cliente_telefone, servico_id, data, hora, id], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (this.changes === 0) {
      return res.status(404).json({ error: 'Agendamento não encontrado' });
    }

    res.json({ message: 'Agendamento atualizado com sucesso' });
  });
});

// DELETE /api/agendamentos/:id - Cancelar agendamento
router.delete('/agendamentos/:id', (req, res) => {
  const { id } = req.params;

  const sql = "UPDATE agendamentos SET status = 'cancelado', atualizado_em = CURRENT_TIMESTAMP WHERE id = ?";
  db.run(sql, [id], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (this.changes === 0) {
      return res.status(404).json({ error: 'Agendamento não encontrado' });
    }

    res.json({ message: 'Agendamento cancelado com sucesso' });
  });
});

// GET /api/avaliacoes - Listar avaliações
router.get('/avaliacoes', (req, res) => {
  db.all("SELECT * FROM avaliacoes ORDER BY criado_em DESC LIMIT 10", [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

// POST /api/avaliacoes - Criar avaliação
router.post('/avaliacoes', (req, res) => {
  const { cliente_nome, servico_nome, estrelas, comentario } = req.body;

  if (!cliente_nome || !servico_nome || !estrelas) {
    return res.status(400).json({ error: 'Nome do cliente, serviço e estrelas são obrigatórios' });
  }

  if (estrelas < 1 || estrelas > 5) {
    return res.status(400).json({ error: 'Estrelas devem ser entre 1 e 5' });
  }

  const sql = "INSERT INTO avaliacoes (cliente_nome, servico_nome, estrelas, comentario) VALUES (?, ?, ?, ?)";
  db.run(sql, [cliente_nome, servico_nome, estrelas, comentario || ''], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    res.json({
      id: this.lastID,
      message: 'Avaliação criada com sucesso'
    });
  });
});

module.exports = router;