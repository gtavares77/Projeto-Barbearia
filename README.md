# Barbearia Premium - Sistema de Agendamento

Um sistema completo de agendamento online para barbearia com design moderno, painel administrativo e sistema de avaliações.

## ✨ Funcionalidades

### Para Clientes
- ✅ **Agendamento Online**: Escolha serviço, data e horário disponível
- ✅ **Horários Inteligentes**: Sistema evita conflitos e pausa almoço (12h-13h30)
- ✅ **Confirmação por WhatsApp**: Notificação automática após agendamento
- ✅ **Avaliações**: Clientes podem deixar feedback voluntariamente
- ✅ **Comodidades**: Informações sobre Wi-Fi, sofá, água e banheiro

### Para o Dono
- 🔒 **Painel Administrativo**: Acesso protegido por senha
- 📊 **Dashboard**: Estatísticas e visão geral dos agendamentos
- ✏️ **Gerenciamento**: Editar, cancelar e atualizar status dos agendamentos
- 📅 **Calendário**: Visualização organizada por data
- 🔍 **Filtros**: Buscar agendamentos por data e status

## 🎨 Design

- **Tema**: Fundo escuro profissional com textura sutil
- **Cores**: Dourado premium (#d4af37) e preto elegante (#1a1a1a)
- **Responsivo**: Funciona perfeitamente em desktop, tablet e mobile
- **UX Moderna**: Interface intuitiva e elegante

## 🛠️ Tecnologias

- **Frontend**: HTML5, CSS3, JavaScript Vanilla
- **Backend**: Node.js + Express
- **Banco de Dados**: SQLite (sem necessidade de servidor externo)
- **Notificações**: Twilio WhatsApp API

## 🚀 Instalação e Uso

### 1. Instalar Dependências

```bash
cd backend
npm install
```

### 2. Configurar Ambiente

Edite o arquivo `backend/.env`:

```env
# Senha do painel admin (mude para algo seguro)
ADMIN_PASSWORD=sua_senha_segura_aqui

# Configurações Twilio (opcional - para WhatsApp)
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_WHATSAPP_NUMBER=whatsapp:+14155238886
DONO_WHATSAPP_NUMBER=+5511999999999
```

### 3. Iniciar Servidor

```bash
cd backend
npm start
```

### 4. Acessar Sistema

- **Site dos Clientes**: http://localhost:3000
- **Painel Admin**: http://localhost:3000/admin

## 📋 Serviços Disponíveis

| Serviço | Duração | Preço |
|---------|---------|-------|
| Corte Disfarçado | 30 min | R$ 25,00 |
| Corte Social | 30 min | R$ 20,00 |
| Barba | 30 min | R$ 15,00 |
| Corte + Barba | 60 min | R$ 35,00 |

## 🕐 Horário de Funcionamento

- **Abertura**: 08:00
- **Fechamento**: 18:00
- **Intervalo**: 12:00 - 13:30 (pausa almoço)
- **Slots**: A cada 30 minutos

## 📁 Estrutura do Projeto

```
barbearia-agendamento/
├── frontend/
│   ├── index.html      # Página principal (cliente)
│   ├── admin.html      # Painel administrativo
│   ├── styles.css      # CSS principal
│   ├── admin.css       # CSS do admin
│   ├── app.js          # JavaScript principal
│   └── admin.js        # JavaScript do admin
├── backend/
│   ├── server.js       # Servidor Express
│   ├── db.js           # Configuração SQLite
│   ├── config.js       # Configurações gerais
│   ├── package.json    # Dependências
│   ├── .env            # Variáveis de ambiente
│   └── routes/
│       ├── agendamentos.js  # API pública
│       └── admin.js         # API administrativa
└── README.md
```

## 🔧 Configurações Avançadas

### WhatsApp (Twilio)

1. Crie uma conta no [Twilio](https://www.twilio.com/)
2. Configure um número WhatsApp
3. Adicione as credenciais no `.env`
4. O sistema enviará confirmações automaticamente

### Personalização

- **Serviços**: Edite `backend/db.js` para alterar preços/durações
- **Horários**: Modifique `backend/config.js`
- **Cores**: Ajuste variáveis CSS em `styles.css`
- **Logo**: Substitua o ícone no HTML

## 🔒 Segurança

- Senha de admin armazenada em hash (recomendado alterar)
- Autenticação JWT-like simples para admin
- Validação de entrada em todas as APIs
- CORS configurado apenas para localhost

## 📱 Responsividade

O site é totalmente responsivo e funciona em:
- 📱 **Mobile**: Layout otimizado para telas pequenas
- 📟 **Tablet**: Interface adaptável
- 💻 **Desktop**: Experiência completa

## 🐛 Troubleshooting

### Erro de porta ocupada
```bash
# Mude a porta no .env
PORT=3001
```

### Banco não cria tabelas
```bash
# Delete o arquivo barbearia.db e reinicie
rm backend/barbearia.db
npm start
```

### WhatsApp não funciona
- Verifique credenciais Twilio
- Confirme que o número está configurado
- Teste com créditos de teste do Twilio

## 🤝 Contribuição

Sinta-se à vontade para melhorar o projeto:
1. Fork o repositório
2. Crie uma branch (`git checkout -b feature/nova-funcionalidade`)
3. Commit suas mudanças (`git commit -am 'Adiciona nova funcionalidade'`)
4. Push para a branch (`git push origin feature/nova-funcionalidade`)
5. Abra um Pull Request

## 📄 Licença

Este projeto é open source e está sob a licença MIT.

---

**Desenvolvido com ❤️ para barbearias modernas**