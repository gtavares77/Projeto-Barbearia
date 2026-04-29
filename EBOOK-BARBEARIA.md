# Ebook: Crie um Site de Barbearia do Zero

## 1. Introdução
Este ebook foi feito para você aprender a criar um site completo para uma barbearia, com agendamentos e um painel administrativo protegido por senha.

Aqui está o que você vai aprender:
- Como montar a estrutura do projeto
- Como criar a página do cliente
- Como criar o backend em Node.js e Express
- Como usar SQLite para guardar agendamentos
- Como proteger o acesso do dono com um login
- Como testar o site localmente

> Este material é pensado para ser simples, explicando cada etapa como se fosse um passo-a-passo.

---

## 2. Tecnologias usadas

Para o projeto usamos:
- HTML: para a página do site
- CSS: para deixar o visual bonito e organizado
- JavaScript no navegador: para controlar cliques, abrir modais e enviar formulários
- Node.js com Express: para criar a parte de servidor
- SQLite: um banco de dados leve que não precisa de instalação complexa
- FontAwesome: para usar ícones bonitos

---

## 3. Estrutura do projeto
A estrutura do projeto ficou assim:

```
barbearia-agendamento/
  backend/
    routes/
      admin.js
      agendamentos.js
      avaliacoes.js
      servicos.js
    db.js
    server.js
    config.js
  frontend/
    index.html
    admin.html
    styles.css
    admin.css
    app.js
    admin.js
  README.md
```

Isso significa que:
- `frontend/` é o site que o cliente vê
- `backend/` é o servidor que processa pedidos e guarda dados
- `db.js` é onde o banco de dados SQLite é inicializado
- `routes/` contém as rotas que falam com o banco

---

## 4. Criação do frontend (página do cliente)

### 4.1 O arquivo `index.html`
Esse arquivo é o que o cliente abre no navegador. Ele contém:
- menu com botões para navegar na página
- área de agendamento
- área de avaliações
- área de comodidades
- modal de confirmação
- modal de admin

Um ponto importante que adicionamos foi um botão com `id="admin-btn"` no cabeçalho.

### 4.2 O modal Admin
Esse modal aparece quando o dono clica em "Admin".

Ele contém:
- um campo de senha
- um botão de enviar
- uma mensagem de erro quando a senha estiver errada

### 4.3 O estilo `styles.css`
No CSS definimos:
- cores da barbearia
- layout com `flexbox` e `grid`
- modal centralizado
- responsividade para celular

O código faz com que o modal fique no centro da tela e fique escondido até o dono abrir.

---

## 5. Funções do navegador (`app.js`)

O arquivo `app.js` traz a lógica para:
- carregar serviços a partir da API do servidor
- escolher serviço, data e horário
- enviar o agendamento ao servidor
- mostrar mensagem de confirmação
- abrir/fechar o modal do admin
- fazer login do admin

### 5.1 Como o login do admin funciona
Adicionamos estas funções:
- `abrirModalAdmin()` para mostrar o modal
- `fecharModalAdmin()` para fechar o modal
- `fazerLoginAdmin(e)` para enviar a senha ao servidor

Quando a senha está correta, o navegador faz `window.location.href = '/admin'`.

---

## 6. O backend com Node.js e Express

### 6.1 `server.js`
Este é o arquivo principal do servidor.
Ele faz:
- configurar o Express
- usar rotas JSON com `app.use('/api', ...)`
- abrir a pasta `frontend/` para servir os arquivos estáticos
- criar a rota `/admin` para abrir o painel administrativo

### 6.2 `config.js`
Aqui guarda uma senha segura para o admin:
- `adminPassword: process.env.ADMIN_PASSWORD || 'barbearia123'`

### 6.3 Rotas de API
No `backend/routes/` existem arquivos como:
- `servicos.js`: para carregar os serviços disponíveis
- `agendamentos.js`: para criar e ler agendamentos
- `avaliacoes.js`: para enviar e listar avaliações
- `admin.js`: para checar login do dono e listar agendamentos para o painel

No `admin.js`, há uma rota muito importante:
- `POST /api/admin/login` recebe `{ password }`
- se a senha estiver correta, retorna um token
- se estiver errada, retorna `401 Unauthorized`

---

## 7. Banco de dados com SQLite

### 7.1 `db.js`
Neste arquivo a gente abre um arquivo `.sqlite` e, se necessário, cria as tabelas.

As tabelas principais são:
- `servicos`
- `agendamentos`
- `avaliacoes`

Isso permite que o site lembre dos agendamentos e avaliações mesmo depois que o servidor desligar.

---

## 8. Como montar tudo do zero passo a passo

### Passo 1: preparar o ambiente
Você precisa ter instalado:
- Node.js
- Git (opcional)

### Passo 2: criar pastas
Faça assim:
```
barbearia-agendamento/
  backend/
  frontend/
```

### Passo 3: iniciar o backend
Dentro de `backend/`, rode:
```
npm init -y
npm install express sqlite3 cors body-parser dotenv
```

### Passo 4: criar `server.js`
Escreva o servidor Express que:
- usa `express.json()`
- serve arquivos estáticos
- usa rotas
- escuta a porta 3000

### Passo 5: criar `db.js`
Agora crie o banco SQLite e as tabelas. Exemplo:
```js
const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./barbearia.sqlite');

// Cria tabelas se não existirem
```

### Passo 6: criar rotas de serviço
No `backend/routes/`, crie arquivos para cada recurso:
- `servicos.js`
- `agendamentos.js`
- `avaliacoes.js`
- `admin.js`

Cada arquivo exporta um `router` do Express.

### Passo 7: criar frontend básico
No `frontend/`, crie:
- `index.html`
- `styles.css`
- `app.js`

### Passo 8: criar o modal admin no `index.html`
Adicione um botão e o modal dentro do arquivo HTML.

### Passo 9: conectar o login do admin ao backend
No `app.js`, faça uma chamada `fetch('/api/admin/login', ...)` e trate a resposta.

### Passo 10: rodar e testar
No terminal, vá para `backend/` e rode:
```
node server.js
```
Abra `http://localhost:3000` no navegador.

---

## 9. Como testar sozinho

1. Abra o projeto no seu editor
2. Verifique se o servidor está rodando em `backend/server.js`
3. Abra o navegador em `http://localhost:3000`
4. Clique no botão `Admin`
5. Digite a senha `barbearia123`
6. Veja se abre `/admin`

Se algo não funcionar, veja se há mensagens de erro no console do navegador ou no terminal.

---

## 10. Como modificar para sua barbearia

### Alterar a senha de admin
No arquivo `backend/config.js`, mude:
```js
adminPassword: process.env.ADMIN_PASSWORD || 'barbearia123'
```
Para uma senha sua.

### Alterar serviços
No arquivo `frontend/app.js`, a lista de serviços vem do servidor. Você pode mudar os dados em `backend/routes/servicos.js` ou no script que popula o banco.

### Alterar texto e cores
Use o `index.html` e `styles.css` para:
- trocar o nome da barbearia
- trocar o telefone
- ajustar as cores

---

## 11. Dicas finais
- Comece pequeno: primeiro faça a página HTML simples
- Depois adicione o CSS para ficar bonito
- Depois adicione o JavaScript para funcionar
- Por último, conecte ao backend e ao banco de dados

### O mais importante
O site funciona como dois lados:
- o cliente vê o site e faz agendamentos
- o dono vê os agendamentos ao entrar com senha

Isso é o que faz um sistema de barbearia completo.

---

## 12. Próximos passos que você pode tentar
- Fazer o login do admin sem precisar redirecionar
- Mostrar os agendamentos diretamente no modal
- Adicionar mais serviços
- Permitir editar ou cancelar agendamentos

Boa sorte! Agora você tem um guia completo para fazer tudo sozinho do zero.
