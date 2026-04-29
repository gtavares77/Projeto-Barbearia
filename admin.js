// Variáveis globais
let authToken = null;
let agendamentos = [];
let agendamentoAtual = null;

// Verificar se já está logado
document.addEventListener('DOMContentLoaded', function() {
  const token = localStorage.getItem('admin_token');
  if (token) {
    authToken = token;
    mostrarDashboard();
    carregarDados();
  } else {
    mostrarLogin();
  }

  configurarEventos();
});

// Configurar eventos
function configurarEventos() {
  // Login
  document.getElementById('login-form').addEventListener('submit', fazerLogin);

  // Logout
  document.getElementById('logout-btn').addEventListener('click', fazerLogout);

  // Filtros
  document.getElementById('btn-filtrar').addEventListener('click', aplicarFiltros);
  document.getElementById('btn-limpar').addEventListener('click', limparFiltros);
  document.getElementById('btn-refresh').addEventListener('click', carregarAgendamentos);

  // Modais
  document.querySelectorAll('.modal-close').forEach(close => {
    close.addEventListener('click', fecharTodosModais);
  });

  document.querySelectorAll('.modal').forEach(modal => {
    modal.addEventListener('click', function(e) {
      if (e.target === this) {
        fecharTodosModais();
      }
    });
  });

  // Edição
  document.getElementById('btn-editar').addEventListener('click', abrirModalEdicao);
  document.getElementById('btn-salvar').addEventListener('click', salvarEdicao);
  document.getElementById('btn-confirmar').addEventListener('click', confirmarAcao);
}

// Mostrar seções
function mostrarLogin() {
  document.getElementById('login-section').style.display = 'flex';
  document.getElementById('dashboard-section').style.display = 'none';
}

function mostrarDashboard() {
  document.getElementById('login-section').style.display = 'none';
  document.getElementById('dashboard-section').style.display = 'block';
}

// Login
async function fazerLogin(e) {
  e.preventDefault();

  const password = document.getElementById('admin-password').value;
  const errorDiv = document.getElementById('login-error');

  try {
    mostrarLoading(true);
    const response = await fetch('/api/admin/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ password })
    });

    const result = await response.json();

    if (response.ok) {
      authToken = result.token;
      localStorage.setItem('admin_token', authToken);
      mostrarDashboard();
      carregarDados();
      errorDiv.style.display = 'none';
    } else {
      errorDiv.textContent = result.error || 'Erro no login';
      errorDiv.style.display = 'block';
    }
  } catch (error) {
    console.error('Erro no login:', error);
    errorDiv.textContent = 'Erro ao fazer login. Tente novamente.';
    errorDiv.style.display = 'block';
  } finally {
    mostrarLoading(false);
  }
}

// Logout
function fazerLogout() {
  authToken = null;
  localStorage.removeItem('admin_token');
  document.getElementById('login-form').reset();
  mostrarLogin();
}

// Carregar dados
async function carregarDados() {
  await Promise.all([
    carregarEstatisticas(),
    carregarAgendamentos()
  ]);
}

// Carregar estatísticas
async function carregarEstatisticas() {
  try {
    const response = await fetch('/api/admin/estatisticas', {
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    });

    if (response.ok) {
      const stats = await response.json();
      renderizarEstatisticas(stats);
    } else if (response.status === 401) {
      fazerLogout();
    }
  } catch (error) {
    console.error('Erro ao carregar estatísticas:', error);
  }
}

// Renderizar estatísticas
function renderizarEstatisticas(stats) {
  const grid = document.getElementById('stats-grid');
  grid.innerHTML = '';

  const estatisticas = [
    {
      icon: 'fas fa-calendar-day',
      value: stats.agendamentosHoje,
      label: 'Agendamentos Hoje'
    },
    {
      icon: 'fas fa-calendar-alt',
      value: stats.totalAgendamentos,
      label: 'Total de Agendamentos'
    },
    {
      icon: 'fas fa-star',
      value: stats.servicosPopulares.length > 0 ? stats.servicosPopulares[0].nome : 'N/A',
      label: 'Serviço Mais Popular'
    },
    {
      icon: 'fas fa-chart-line',
      value: stats.servicosPopulares.length > 0 ? stats.servicosPopulares[0].quantidade : '0',
      label: 'Agendamentos do Top Serviço'
    }
  ];

  estatisticas.forEach(stat => {
    const card = document.createElement('div');
    card.className = 'stat-card';
    card.innerHTML = `
      <div class="stat-icon">
        <i class="${stat.icon}"></i>
      </div>
      <div class="stat-value">${stat.value}</div>
      <div class="stat-label">${stat.label}</div>
    `;
    grid.appendChild(card);
  });
}

// Carregar agendamentos
async function carregarAgendamentos() {
  try {
    mostrarLoading(true);
    const response = await fetch('/api/admin/agendamentos', {
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    });

    if (response.ok) {
      agendamentos = await response.json();
      renderizarAgendamentos(agendamentos);
    } else if (response.status === 401) {
      fazerLogout();
    }
  } catch (error) {
    console.error('Erro ao carregar agendamentos:', error);
  } finally {
    mostrarLoading(false);
  }
}

// Renderizar agendamentos
function renderizarAgendamentos(agendamentosLista) {
  const tbody = document.getElementById('agendamentos-tbody');
  const noData = document.getElementById('no-agendamentos');

  tbody.innerHTML = '';

  if (agendamentosLista.length === 0) {
    noData.style.display = 'block';
    return;
  }

  noData.style.display = 'none';

  agendamentosLista.forEach(agendamento => {
    const tr = document.createElement('tr');

    const statusClass = `status-${agendamento.status}`;
    const statusText = agendamento.status.charAt(0).toUpperCase() + agendamento.status.slice(1);

    tr.innerHTML = `
      <td>${agendamento.id}</td>
      <td>${agendamento.cliente_nome}</td>
      <td>${agendamento.cliente_telefone}</td>
      <td>${agendamento.servico_nome}</td>
      <td>${formatarData(agendamento.data)}</td>
      <td>${agendamento.hora}</td>
      <td><span class="status-badge ${statusClass}">${statusText}</span></td>
      <td>
        <button class="action-btn" onclick="verDetalhes(${agendamento.id})" title="Ver detalhes">
          <i class="fas fa-eye"></i>
        </button>
        <button class="action-btn" onclick="editarAgendamento(${agendamento.id})" title="Editar">
          <i class="fas fa-edit"></i>
        </button>
        <button class="action-btn danger" onclick="cancelarAgendamento(${agendamento.id})" title="Cancelar">
          <i class="fas fa-times"></i>
        </button>
      </td>
    `;

    tbody.appendChild(tr);
  });
}

// Aplicar filtros
function aplicarFiltros() {
  const data = document.getElementById('filter-data').value;
  const status = document.getElementById('filter-status').value;

  let filtrados = agendamentos;

  if (data) {
    filtrados = filtrados.filter(a => a.data === data);
  }

  if (status) {
    filtrados = filtrados.filter(a => a.status === status);
  }

  renderizarAgendamentos(filtrados);
}

// Limpar filtros
function limparFiltros() {
  document.getElementById('filter-data').value = '';
  document.getElementById('filter-status').value = '';
  renderizarAgendamentos(agendamentos);
}

// Ver detalhes
function verDetalhes(id) {
  agendamentoAtual = agendamentos.find(a => a.id === id);
  if (!agendamentoAtual) return;

  const body = document.getElementById('modal-detalhes-body');
  const statusText = agendamentoAtual.status.charAt(0).toUpperCase() + agendamentoAtual.status.slice(1);

  body.innerHTML = `
    <div class="detalhes-grid">
      <div class="detalhe-item">
        <strong>ID:</strong> ${agendamentoAtual.id}
      </div>
      <div class="detalhe-item">
        <strong>Cliente:</strong> ${agendamentoAtual.cliente_nome}
      </div>
      <div class="detalhe-item">
        <strong>Telefone:</strong> ${agendamentoAtual.cliente_telefone}
      </div>
      <div class="detalhe-item">
        <strong>Serviço:</strong> ${agendamentoAtual.servico_nome}
      </div>
      <div class="detalhe-item">
        <strong>Data:</strong> ${formatarData(agendamentoAtual.data)}
      </div>
      <div class="detalhe-item">
        <strong>Hora:</strong> ${agendamentoAtual.hora}
      </div>
      <div class="detalhe-item">
        <strong>Duração:</strong> ${agendamentoAtual.duracao_minutos} minutos
      </div>
      <div class="detalhe-item">
        <strong>Preço:</strong> R$ ${agendamentoAtual.preco.toFixed(2)}
      </div>
      <div class="detalhe-item">
        <strong>Status:</strong> <span class="status-badge status-${agendamentoAtual.status}">${statusText}</span>
      </div>
      <div class="detalhe-item">
        <strong>Criado em:</strong> ${formatarDataHora(agendamentoAtual.criado_em)}
      </div>
      <div class="detalhe-item">
        <strong>Atualizado em:</strong> ${formatarDataHora(agendamentoAtual.atualizado_em)}
      </div>
      ${agendamentoAtual.notas ? `<div class="detalhe-item"><strong>Notas:</strong> ${agendamentoAtual.notas}</div>` : ''}
    </div>
  `;

  document.getElementById('modal-detalhes').style.display = 'block';
}

// Editar agendamento
function editarAgendamento(id) {
  agendamentoAtual = agendamentos.find(a => a.id === id);
  if (!agendamentoAtual) return;

  // Preencher formulário
  document.getElementById('edit-id').value = agendamentoAtual.id;
  document.getElementById('edit-nome').value = agendamentoAtual.cliente_nome;
  document.getElementById('edit-telefone').value = agendamentoAtual.cliente_telefone;
  document.getElementById('edit-status').value = agendamentoAtual.status;
  document.getElementById('edit-notas').value = agendamentoAtual.notas || '';

  document.getElementById('modal-edicao').style.display = 'block';
}

// Abrir modal de edição a partir dos detalhes
function abrirModalEdicao() {
  fecharModal();
  editarAgendamento(agendamentoAtual.id);
}

// Salvar edição
async function salvarEdicao(e) {
  e.preventDefault();

  const id = document.getElementById('edit-id').value;
  const nome = document.getElementById('edit-nome').value.trim();
  const telefone = document.getElementById('edit-telefone').value.trim();
  const status = document.getElementById('edit-status').value;
  const notas = document.getElementById('edit-notas').value.trim();

  if (!nome || !telefone) {
    alert('Nome e telefone são obrigatórios.');
    return;
  }

  try {
    mostrarLoading(true);
    const response = await fetch(`/api/admin/agendamentos/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`
      },
      body: JSON.stringify({
        cliente_nome: nome,
        cliente_telefone: telefone,
        status,
        notas
      })
    });

    if (response.ok) {
      fecharModalEdicao();
      carregarDados();
      alert('Agendamento atualizado com sucesso!');
    } else {
      const error = await response.json();
      alert(error.error || 'Erro ao atualizar agendamento.');
    }
  } catch (error) {
    console.error('Erro ao salvar edição:', error);
    alert('Erro ao salvar alterações. Tente novamente.');
  } finally {
    mostrarLoading(false);
  }
}

// Cancelar agendamento
function cancelarAgendamento(id) {
  agendamentoAtual = agendamentos.find(a => a.id === id);
  if (!agendamentoAtual) return;

  const body = document.getElementById('modal-confirmacao-body');
  body.innerHTML = `
    <p>Tem certeza que deseja cancelar o agendamento de <strong>${agendamentoAtual.cliente_nome}</strong>?</p>
    <p><strong>Serviço:</strong> ${agendamentoAtual.servico_nome}</p>
    <p><strong>Data:</strong> ${formatarData(agendamentoAtual.data)} às ${agendamentoAtual.hora}</p>
    <p style="color: #dc3545; margin-top: 15px;"><strong>Esta ação não pode ser desfeita!</strong></p>
  `;

  document.getElementById('btn-confirmar').onclick = () => executarCancelamento(id);
  document.getElementById('modal-confirmacao').style.display = 'block';
}

// Executar cancelamento
async function executarCancelamento(id) {
  try {
    mostrarLoading(true);
    const response = await fetch(`/api/admin/agendamentos/${id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    });

    if (response.ok) {
      fecharModalConfirmacao();
      carregarDados();
      alert('Agendamento cancelado com sucesso!');
    } else {
      const error = await response.json();
      alert(error.error || 'Erro ao cancelar agendamento.');
    }
  } catch (error) {
    console.error('Erro ao cancelar agendamento:', error);
    alert('Erro ao cancelar agendamento. Tente novamente.');
  } finally {
    mostrarLoading(false);
  }
}

// Confirmar ação genérica
function confirmarAcao() {
  // Implementação específica conforme necessidade
}

// Fechar modais
function fecharTodosModais() {
  document.querySelectorAll('.modal').forEach(modal => {
    modal.style.display = 'none';
  });
}

function fecharModal() {
  document.getElementById('modal-detalhes').style.display = 'none';
}

function fecharModalEdicao() {
  document.getElementById('modal-edicao').style.display = 'none';
}

function fecharModalConfirmacao() {
  document.getElementById('modal-confirmacao').style.display = 'none';
}

// Mostrar loading
function mostrarLoading(show) {
  document.getElementById('loading-modal').style.display = show ? 'block' : 'none';
}

// Utilitários
function formatarData(data) {
  const [ano, mes, dia] = data.split('-');
  return `${dia}/${mes}/${ano}`;
}

function formatarDataHora(dataString) {
  const data = new Date(dataString);
  return data.toLocaleString('pt-BR');
}