// Variáveis globais
let servicos = [];
let servicoSelecionado = null;
let dataSelecionada = null;
let horarioSelecionado = null;
let horariosDisponiveis = [];

// Inicialização
document.addEventListener('DOMContentLoaded', function() {
  configurarDataMinima();
  carregarServicos();
  configurarEventos();
  carregarAvaliacoes();
});

// Configurar data mínima (hoje)
function configurarDataMinima() {
  const hoje = new Date().toISOString().split('T')[0];
  document.getElementById('data-agendamento').min = hoje;
}

// Carregar serviços da API
async function carregarServicos() {
  try {
    const response = await fetch('/api/servicos');
    servicos = await response.json();
    renderizarServicos();
  } catch (error) {
    console.error('Erro ao carregar serviços:', error);
    mostrarErro('Erro ao carregar serviços. Tente novamente.');
  }
}

// Renderizar grid de serviços
function renderizarServicos() {
  const grid = document.getElementById('services-grid');
  grid.innerHTML = '';

  servicos.forEach(servico => {
    const card = document.createElement('div');
    card.className = 'service-card';
    card.onclick = () => selecionarServico(servico.id);

    card.innerHTML = `
      <h4>${servico.nome}</h4>
      <div class="price">R$ ${servico.preco.toFixed(2)}</div>
      <div class="duration">${servico.duracao_minutos} minutos</div>
    `;

    grid.appendChild(card);
  });
}

// Selecionar serviço
function selecionarServico(servicoId) {
  servicoSelecionado = servicoId;

  // Remover seleção anterior
  document.querySelectorAll('.service-card').forEach(card => {
    card.classList.remove('selected');
  });

  // Adicionar seleção ao clicado
  event.target.closest('.service-card').classList.add('selected');

  // Carregar horários se data já estiver selecionada
  if (dataSelecionada) {
    carregarHorarios();
  }
}

// Carregar horários disponíveis
async function carregarHorarios() {
  const dataInput = document.getElementById('data-agendamento');
  dataSelecionada = dataInput.value;

  if (!dataSelecionada || !servicoSelecionado) {
    return;
  }

  try {
    mostrarLoading(true);
    const response = await fetch(`/api/horarios-disponiveis?data=${dataSelecionada}&servico=${servicoSelecionado}`);
    horariosDisponiveis = await response.json();
    renderizarHorarios();
  } catch (error) {
    console.error('Erro ao carregar horários:', error);
    mostrarErro('Erro ao carregar horários disponíveis.');
  } finally {
    mostrarLoading(false);
  }
}

// Renderizar horários
function renderizarHorarios() {
  const container = document.getElementById('horarios-container');

  if (horariosDisponiveis.length === 0) {
    container.innerHTML = '<p class="info-text">Nenhum horário disponível para esta data.</p>';
    return;
  }

  container.innerHTML = '';

  horariosDisponiveis.forEach(horario => {
    const btn = document.createElement('button');
    btn.className = 'horario-btn';
    btn.textContent = horario;
    btn.onclick = () => selecionarHorario(horario);
    container.appendChild(btn);
  });
}

// Selecionar horário
function selecionarHorario(horario) {
  horarioSelecionado = horario;

  // Remover seleção anterior
  document.querySelectorAll('.horario-btn').forEach(btn => {
    btn.classList.remove('selected');
  });

  // Adicionar seleção ao clicado
  event.target.classList.add('selected');
}

// Configurar eventos
function configurarEventos() {
  // Formulário de agendamento
  document.getElementById('agendamento-form').addEventListener('submit', criarAgendamento);

  // Formulário de avaliação
  document.getElementById('avaliacao-form').addEventListener('submit', criarAvaliacao);

  // Estrelas da avaliação
  document.querySelectorAll('#estrelas-avaliacao i').forEach(star => {
    star.addEventListener('click', function() {
      const rating = this.dataset.rating;
      selecionarEstrelas(rating);
    });
  });

  // Modal de confirmação
  const modalCloseBtn = document.querySelector('#modal-confirmacao .modal-close');
  if (modalCloseBtn) {
    modalCloseBtn.addEventListener('click', fecharModal);
  }
  document.getElementById('modal-confirmacao').addEventListener('click', function(e) {
    if (e.target === this) {
      fecharModal();
    }
  });

  // Botão admin
  const adminBtn = document.getElementById('admin-btn');
  if (adminBtn) {
    adminBtn.addEventListener('click', abrirModalAdmin);
  }

  // Fechar modal admin
  const fecharModalAdminBtn = document.getElementById('fechar-modal-admin');
  if (fecharModalAdminBtn) {
    fecharModalAdminBtn.addEventListener('click', fecharModalAdmin);
  }

  // Formulário de login admin
  const adminForm = document.getElementById('admin-login-form');
  if (adminForm) {
    adminForm.addEventListener('submit', fazerLoginAdmin);
  }

  // Fechar modal ao clicar fora
  const modalAdmin = document.getElementById('modal-admin');
  if (modalAdmin) {
    modalAdmin.addEventListener('click', function(e) {
      if (e.target === this) {
        fecharModalAdmin();
      }
    });
  }
}

// Criar agendamento
async function criarAgendamento(e) {
  e.preventDefault();

  if (!servicoSelecionado || !dataSelecionada || !horarioSelecionado) {
    mostrarErro('Por favor, selecione serviço, data e horário.');
    return;
  }

  const nome = document.getElementById('cliente-nome').value.trim();
  const telefone = document.getElementById('cliente-telefone').value.trim();

  if (!nome || !telefone) {
    mostrarErro('Por favor, preencha nome e telefone.');
    return;
  }

  const agendamento = {
    cliente_nome: nome,
    cliente_telefone: telefone,
    servico_id: servicoSelecionado,
    data: dataSelecionada,
    hora: horarioSelecionado
  };

  try {
    mostrarLoading(true);
    const response = await fetch('/api/agendamentos', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(agendamento)
    });

    const result = await response.json();

    if (response.ok) {
      mostrarConfirmacao(result.agendamento);
      resetarFormulario();
      // Recarregar horários para atualizar disponibilidade
      carregarHorarios();
    } else {
      mostrarErro(result.error || 'Erro ao criar agendamento.');
    }
  } catch (error) {
    console.error('Erro ao criar agendamento:', error);
    mostrarErro('Erro ao criar agendamento. Tente novamente.');
  } finally {
    mostrarLoading(false);
  }
}

// Mostrar confirmação
function mostrarConfirmacao(agendamento) {
  const servico = servicos.find(s => s.id === agendamento.servico_id);
  const modal = document.getElementById('modal-confirmacao');
  const body = document.getElementById('modal-body');

  body.innerHTML = `
    <div style="text-align: center;">
      <i class="fas fa-check-circle" style="font-size: 3rem; color: #28a745; margin-bottom: 20px;"></i>
      <h4>Agendamento Confirmado!</h4>
      <p><strong>ID do Agendamento:</strong> #${agendamento.id}</p>
      <p><strong>Serviço:</strong> ${servico.nome}</p>
      <p><strong>Data:</strong> ${formatarData(agendamento.data)}</p>
      <p><strong>Horário:</strong> ${agendamento.hora}</p>
      <p><strong>Cliente:</strong> ${agendamento.cliente_nome}</p>
      <p style="margin-top: 20px; color: #cccccc;">
        Você receberá uma confirmação por WhatsApp em breve.
        Guarde o ID do agendamento para futuras alterações.
      </p>
    </div>
  `;

  modal.classList.add('show');
}

// Resetar formulário
function resetarFormulario() {
  document.getElementById('agendamento-form').reset();
  servicoSelecionado = null;
  dataSelecionada = null;
  horarioSelecionado = null;

  document.querySelectorAll('.service-card').forEach(card => {
    card.classList.remove('selected');
  });

  document.querySelectorAll('.horario-btn').forEach(btn => {
    btn.classList.remove('selected');
  });

  document.getElementById('horarios-container').innerHTML = '<p class="info-text">Selecione uma data primeiro</p>';
}

// Fechar modal
function fecharModal() {
  document.getElementById('modal-confirmacao').style.display = 'none';
}

// Mostrar loading
function mostrarLoading(show) {
  document.getElementById('loading-modal').style.display = show ? 'block' : 'none';
}

// Mostrar erro
function mostrarErro(mensagem) {
  // Por enquanto, apenas alert. Pode ser melhorado com toast
  alert(mensagem);
}

// Navegação entre abas
function showTab(tabName) {
  // Esconder todas as abas
  document.querySelectorAll('.tab-content').forEach(tab => {
    tab.classList.remove('active');
  });

  // Remover classe active dos botões
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.classList.remove('active');
  });

  // Mostrar aba selecionada
  document.getElementById(tabName).classList.add('active');

  // Ativar botão
  event.target.classList.add('active');
}

// Sistema de avaliações
let estrelasSelecionadas = 0;

// Selecionar estrelas
function selecionarEstrelas(rating) {
  estrelasSelecionadas = rating;
  document.querySelectorAll('#estrelas-avaliacao i').forEach((star, index) => {
    if (index < rating) {
      star.classList.add('active');
    } else {
      star.classList.remove('active');
    }
  });
}

// Criar avaliação
async function criarAvaliacao(e) {
  e.preventDefault();

  const nome = document.getElementById('avaliacao-nome').value.trim();
  const servico = document.getElementById('avaliacao-servico').value;
  const comentario = document.getElementById('avaliacao-comentario').value.trim();

  if (!nome || !servico || estrelasSelecionadas === 0) {
    mostrarErro('Por favor, preencha nome, serviço e avaliação.');
    return;
  }

  const avaliacao = {
    cliente_nome: nome,
    servico_nome: servico,
    estrelas: estrelasSelecionadas,
    comentario: comentario
  };

  try {
    mostrarLoading(true);
    const response = await fetch('/api/avaliacoes', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(avaliacao)
    });

    const result = await response.json();

    if (response.ok) {
      document.getElementById('avaliacao-form').reset();
      selecionarEstrelas(0);
      carregarAvaliacoes();
      alert('Avaliação enviada com sucesso! Obrigado pelo feedback.');
    } else {
      mostrarErro(result.error || 'Erro ao enviar avaliação.');
    }
  } catch (error) {
    console.error('Erro ao enviar avaliação:', error);
    mostrarErro('Erro ao enviar avaliação. Tente novamente.');
  } finally {
    mostrarLoading(false);
  }
}

// Carregar avaliações
async function carregarAvaliacoes() {
  try {
    const response = await fetch('/api/avaliacoes');
    const avaliacoes = await response.json();
    renderizarAvaliacoes(avaliacoes);
  } catch (error) {
    console.error('Erro ao carregar avaliações:', error);
  }
}

// Renderizar avaliações
function renderizarAvaliacoes(avaliacoes) {
  const container = document.getElementById('avaliacoes-list');
  container.innerHTML = '';

  if (avaliacoes.length === 0) {
    container.innerHTML = '<p class="info-text">Nenhuma avaliação ainda. Seja o primeiro a avaliar!</p>';
    return;
  }

  avaliacoes.forEach(avaliacao => {
    const card = document.createElement('div');
    card.className = 'avaliacao-card';

    const estrelas = '★'.repeat(avaliacao.estrelas) + '☆'.repeat(5 - avaliacao.estrelas);

    card.innerHTML = `
      <div class="avaliacao-header">
        <div>
          <div class="avaliacao-nome">${avaliacao.cliente_nome}</div>
          <div class="avaliacao-servico">${avaliacao.servico_nome}</div>
        </div>
        <div class="avaliacao-estrelas">${estrelas}</div>
      </div>
      ${avaliacao.comentario ? `<div class="avaliacao-comentario">"${avaliacao.comentario}"</div>` : ''}
      <div class="avaliacao-data">${formatarDataRelativa(avaliacao.criado_em)}</div>
    `;

    container.appendChild(card);
  });
}

// Utilitários
function formatarData(data) {
  const [ano, mes, dia] = data.split('-');
  return `${dia}/${mes}/${ano}`;
}

function formatarDataRelativa(dataString) {
  const data = new Date(dataString);
  const agora = new Date();
  const diffMs = agora - data;
  const diffDias = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDias === 0) return 'Hoje';
  if (diffDias === 1) return 'Ontem';
  if (diffDias < 7) return `${diffDias} dias atrás`;
  if (diffDias < 30) return `${Math.floor(diffDias / 7)} semanas atrás`;
  return `${Math.floor(diffDias / 30)} meses atrás`;
}

// Funções do modal admin
function abrirModalAdmin() {
  document.getElementById('modal-admin').classList.add('show');
  document.getElementById('admin-senha').focus();
}

function fecharModalAdmin() {
  document.getElementById('modal-admin').classList.remove('show');
  document.getElementById('admin-login-form').reset();
  document.getElementById('admin-erro').textContent = '';
}

async function fazerLoginAdmin(e) {
  e.preventDefault();

  const senha = document.getElementById('admin-senha').value.trim();

  if (!senha) {
    document.getElementById('admin-erro').textContent = 'Digite a senha';
    return;
  }

  try {
    mostrarLoading(true);
    const response = await fetch('/api/admin/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ password: senha })
    });

    const result = await response.json();

    if (response.ok) {
      // Salvar token e redirecionar
      localStorage.setItem('adminToken', result.token);
      window.location.href = '/admin';
    } else {
      document.getElementById('admin-erro').textContent = result.error || 'Senha incorreta';
    }
  } catch (error) {
    console.error('Erro no login:', error);
    document.getElementById('admin-erro').textContent = 'Erro ao fazer login. Tente novamente.';
  } finally {
    mostrarLoading(false);
  }
}