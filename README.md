# 📅 AgendaFácil

[![CI - Testes e Deploy](https://github.com/Higor1107/atividade-avaliativa-qualidade-de-software/actions/workflows/ci.yml/badge.svg)](https://github.com/Higor1107/atividade-avaliativa-qualidade-de-software/actions/workflows/ci.yml)
[![Demo](https://img.shields.io/badge/Demo-GitHub%20Pages-blue)](https://Higor1107.github.io/atividade-avaliativa-qualidade-de-software/)

Sistema de agendamentos online com filtro por cidades e múltiplos níveis de acesso. Permite que estabelecimentos gerenciem seus horários e visitantes agendem visitas de forma simples e intuitiva.

## ✨ Funcionalidades

- 🔐 **Cadastro e Login de usuários** com e-mail único e senha segura (bcrypt)
- 🔑 **Autenticação JWT** — token gerado no login para sessões seguras
- 🏢 **Gestão de estabelecimentos**: cadastro, edição e categorização livre
- 📅 **Calendário interativo**: criação e gerenciamento de horários disponíveis
- 🔍 **Busca com filtros**: pesquisa por nome e cidade
- 📋 **Painel do visitante**: visualização de todos os agendamentos com status
- 🔔 **Sistema de notificações**: feedback visual de todas as ações
- 📱 **Responsivo**: funciona em desktop e mobile

## 🏗️ Arquitetura

| Decisão | Justificativa |
|---------|---------------|
| **Express.js** | Framework web robusto, padrão do ecossistema Node.js |
| **SQLite (better-sqlite3)** | Banco de dados leve, sem necessidade de servidor externo |
| **bcryptjs** | Hash seguro de senhas com salt (10 rounds) |
| **jsonwebtoken** | Autenticação stateless via JWT |
| **Vanilla JS (frontend)** | Foco na qualidade do código, sem overhead desnecessário |
| **Vite** | Build moderno e rápido com suporte nativo a ESM |
| **Vitest + supertest** | Framework de testes com suporte a testes de integração HTTP |

### Estrutura

```
server/                           ← Backend Express.js
├── app.js                        ← Configuração Express (exportável para testes)
├── index.js                      ← Ponto de entrada do servidor
├── database.js                   ← Setup e inicialização SQLite
└── routes/
    └── auth.js                   ← POST /api/auth/register e /api/auth/login

src/                              ← Frontend (SPA)
├── index.html                    ← SPA principal
├── css/styles.css                ← Design system completo
├── js/
│   ├── app.js                    ← Router SPA + controller
│   ├── supabaseClient.js         ← Inicialização Supabase
│   ├── utils/                    ← Funções puras (testáveis)
│   │   ├── validators.js         ← Validações de formulário
│   │   ├── dateUtils.js          ← Helpers de data/hora
│   │   ├── formatters.js         ← Formatação de dados
│   │   └── filters.js            ← Filtros e ordenação
│   ├── services/                 ← Integração Supabase
│   │   ├── authService.js
│   │   ├── establishmentService.js
│   │   ├── appointmentService.js
│   │   └── timeSlotService.js
│   └── views/                    ← Componentes de UI
│       ├── loginView.js
│       ├── dashboardView.js
│       ├── calendarView.js
│       ├── establishmentView.js
│       └── visitorView.js

tests/                            ← Testes automatizados
├── validators.test.js            ← 53 testes unitários
├── dateUtils.test.js             ← 40 testes unitários
├── formatters.test.js            ← 39 testes unitários
├── filters.test.js               ← 29 testes unitários
└── integration/
    └── auth.test.js              ← 12 testes de integração (HTTP + SQLite real)
```

## 🛠️ Tecnologias

- **[Express.js](https://expressjs.com)** — Framework web (backend)
- **[SQLite](https://www.sqlite.org)** via **better-sqlite3** — Banco de dados (dev e testes)
- **[bcryptjs](https://github.com/dcodeIO/bcrypt.js)** — Criptografia de senhas
- **[jsonwebtoken](https://github.com/auth0/node-jsonwebtoken)** — Autenticação JWT
- **HTML5, CSS3, JavaScript** (ES Modules) — Frontend
- **[Supabase](https://supabase.com)** — BaaS para funcionalidades adicionais
- **[Vite](https://vite.dev)** — Build tool do frontend
- **[Vitest](https://vitest.dev)** — Framework de testes (173 testes)
- **[supertest](https://github.com/ladjs/supertest)** — Testes de integração HTTP
- **GitHub Actions** — CI/CD
- **GitHub Pages** — Deploy do frontend

## 🚀 Como rodar localmente

### Pré-requisitos
- [Node.js](https://nodejs.org) v18 ou superior

### Instalação

```bash
git clone https://github.com/Higor1107/atividade-avaliativa-qualidade-de-software.git
cd atividade-avaliativa-qualidade-de-software
npm install
```

### Rodar o servidor Express (backend)

```bash
npm run server
```

O servidor inicia em `http://localhost:3000` com:
- API REST: `/api/auth/register` e `/api/auth/login`
- Banco SQLite: `data/app.db` (criado automaticamente)
- Health check: `/api/health`

### Rodar o frontend (modo desenvolvimento)

```bash
npm run dev
```

### Build para produção

```bash
npm run build
npm run preview
```

## 🔌 API REST

### `POST /api/auth/register` — Cadastro de usuário

**Request Body:**
```json
{
  "name": "João da Silva",
  "email": "joao@email.com",
  "password": "senha123"
}
```

**Response (201):**
```json
{
  "message": "Usuário cadastrado com sucesso",
  "user": { "id": 1, "name": "João da Silva", "email": "joao@email.com" },
  "token": "eyJhbGciOiJIUzI1NiIs..."
}
```

**Erros:**
- `400` — Campos obrigatórios faltando, e-mail inválido, ou senha < 6 caracteres
- `409` — E-mail já cadastrado

### `POST /api/auth/login` — Login

**Request Body:**
```json
{
  "email": "joao@email.com",
  "password": "senha123"
}
```

**Response (200):**
```json
{
  "message": "Login realizado com sucesso",
  "user": { "id": 1, "name": "João da Silva", "email": "joao@email.com" },
  "token": "eyJhbGciOiJIUzI1NiIs..."
}
```

**Erros:**
- `400` — Campos obrigatórios faltando
- `401` — Credenciais inválidas

## 🧪 Como rodar os testes

```bash
# Rodar TODOS os testes (unitários + integração)
npm test

# Rodar apenas testes unitários
npm run test:unit

# Rodar apenas testes de integração
npm run test:integration

# Rodar com coverage
npm run test:coverage

# Rodar em modo watch
npm run test:watch
```

### Resultado esperado

```
 ✓ tests/formatters.test.js         (39 tests)
 ✓ tests/validators.test.js         (53 tests)
 ✓ tests/dateUtils.test.js          (40 tests)
 ✓ tests/filters.test.js            (29 tests)
 ✓ tests/integration/auth.test.js   (12 tests)

 Test Files  5 passed (5)
      Tests  173 passed (173)
```

### Detalhes dos testes de integração

Os testes de integração (`tests/integration/auth.test.js`) validam os fluxos reais da aplicação:

| Cenário | Descrição | HTTP |
|---------|-----------|------|
| ✅ Cadastro com sucesso | Cria usuário, verifica persistência no banco e hash da senha | `POST 201` |
| ✅ E-mail duplicado | Rejeita cadastro quando e-mail já existe | `POST 409` |
| ✅ Login válido | Autentica com credenciais corretas e retorna JWT | `POST 200` |
| ✅ Login inválido | Rejeita senha incorreta e e-mail inexistente | `POST 401` |
| ✅ Validações | Campos obrigatórios, formato de e-mail, tamanho de senha | `POST 400` |
| ✅ Case-insensitive | E-mails tratados sem distinção de maiúsculas/minúsculas | — |

> **Importante:** Os testes usam banco de dados SQLite **real em memória** (`:memory:`), sem mocks para persistência. Cada teste é isolado com limpeza da tabela `users` via `beforeEach`.

### Threshold de Coverage

O projeto exige **80% de cobertura mínima** em branches, functions, lines e statements. A pipeline falha automaticamente se este limite não for atingido.

## ⚙️ Pipeline CI/CD

Nossa pipeline (`.github/workflows/ci.yml`) executa automaticamente:

```mermaid
graph LR
    A[Push/PR] --> B[Instalar Dependências]
    B --> C[Rodar Testes + Coverage]
    C --> D{Testes OK?}
    D -->|Sim| E[Build Vite]
    E --> F[Deploy GitHub Pages]
    D -->|Não| G[❌ Pipeline Falha]
```

- **Em todo PR para `main`**: roda os 173 testes (unitários + integração) com verificação de cobertura
- **Deploy automático**: quando o merge é feito na `main`, faz build e deploy no GitHub Pages

## 🔗 Link da Aplicação

[https://Higor1107.github.io/atividade-avaliativa-qualidade-de-software/](https://Higor1107.github.io/atividade-avaliativa-qualidade-de-software/)

## 👥 Integrantes

- **Gabriel Sanches de Souza** — [GitHub](https://github.com/GabrielSanchessz)
- **Higor Silva Monteiro de Souza** — [GitHub](https://github.com/Higor1107)
