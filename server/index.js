/**
 * @module index
 * Ponto de entrada do servidor Express
 * Inicializa o banco de dados SQLite e inicia o servidor HTTP
 */

import { createApp } from './app.js';
import { createDatabase } from './database.js';
import { mkdirSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Garantir que o diretório de dados exista
const dataDir = join(__dirname, '..', 'data');
mkdirSync(dataDir, { recursive: true });

// Criar banco de dados SQLite (arquivo persistente para dev)
const db = createDatabase(join(dataDir, 'app.db'));

// Criar app Express com o banco injetado
const app = createApp(db);

// Porta do servidor
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`\n🚀 AgendaFácil — Servidor rodando em http://localhost:${PORT}`);
  console.log(`📦 Banco de dados: SQLite (${join(dataDir, 'app.db')})`);
  console.log(`🔗 API: http://localhost:${PORT}/api/auth/register`);
  console.log(`🔗 API: http://localhost:${PORT}/api/auth/login`);
  console.log(`💚 Health: http://localhost:${PORT}/api/health\n`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🛑 Encerrando servidor...');
  db.close();
  process.exit(0);
});

process.on('SIGTERM', () => {
  db.close();
  process.exit(0);
});
