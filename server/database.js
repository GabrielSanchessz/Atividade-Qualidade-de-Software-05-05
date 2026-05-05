/**
 * @module database
 * Configuração e inicialização do banco de dados SQLite
 * Utiliza better-sqlite3 para operações síncronas e performáticas
 */

import Database from 'better-sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

/**
 * Cria e inicializa uma instância do banco de dados SQLite
 * @param {string} [dbPath=':memory:'] - Caminho do arquivo SQLite. Padrão: banco em memória (para testes)
 * @returns {Database} Instância do banco de dados
 */
export function createDatabase(dbPath) {
  // Se nenhum caminho for especificado, usa arquivo padrão de dev
  // Para testes: ':memory:' é passado explicitamente
  const resolvedPath = dbPath || join(__dirname, '..', 'data', 'app.db');

  const db = new Database(resolvedPath);

  // Habilitar WAL mode para melhor performance de escrita
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');

  // Criar tabela de usuários
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  return db;
}

/**
 * Instância singleton do banco de dados para uso em produção/desenvolvimento
 * Para testes, cada teste cria sua própria instância com ':memory:'
 */
let _db = null;

export function getDatabase() {
  if (!_db) {
    _db = createDatabase();
  }
  return _db;
}

/**
 * Fecha o banco de dados (útil para cleanup em testes)
 */
export function closeDatabase() {
  if (_db) {
    _db.close();
    _db = null;
  }
}
