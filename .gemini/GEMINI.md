# AgendaFácil — Contexto para Antigravity

## Visão Geral
Sistema de agendamentos online com backend **Express.js** + **SQLite** e frontend **SPA Vanilla JS**.

## Stack Tecnológica
- **Backend:** Express.js v5, better-sqlite3, bcryptjs, jsonwebtoken, cors
- **Frontend:** HTML5, CSS3, Vanilla JavaScript (ES Modules), Vite
- **Banco de Dados:** SQLite (via better-sqlite3) — arquivo `data/app.db` (dev), `:memory:` (testes)
- **Testes:** Vitest + supertest (173 testes: 161 unitários + 12 integração)
- **CI/CD:** GitHub Actions → GitHub Pages

## Setup Rápido
```bash
npm install        # Instala todas as dependências
npm run server     # Inicia o backend Express na porta 3000
npm run dev        # Inicia o frontend Vite (dev server)
npm test           # Roda todos os 173 testes
npm run test:integration  # Roda apenas testes de integração
```

## Estrutura Principal
- `server/` — Backend Express.js (app.js, database.js, routes/auth.js, index.js)
- `src/` — Frontend SPA (index.html, css/, js/)
- `tests/` — Testes unitários (*.test.js) + integração (integration/*.test.js)
- `data/` — Banco SQLite (criado automaticamente, ignorado pelo git)

## API Endpoints
- `POST /api/auth/register` — Cadastro (name, email, password) → retorna user + JWT
- `POST /api/auth/login` — Login (email, password) → retorna user + JWT
- `GET /api/health` — Health check

## Pré-requisitos na Máquina
- Node.js v18+ (recomendado v20 LTS)
- npm (vem com Node.js)
- Git
