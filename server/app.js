/**
 * @module app
 * Configuração do servidor Express
 * Exporta a app para ser usada tanto no servidor quanto nos testes
 */

import express from 'express';
import cors from 'cors';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import authRoutes from './routes/auth.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

/**
 * Cria e configura a aplicação Express
 * @param {Database} db - Instância do banco de dados SQLite
 * @returns {express.Application} Aplicação Express configurada
 */
export function createApp(db) {
  const app = express();

  // Disponibilizar o banco de dados para as rotas via app.get('db')
  app.set('db', db);

  // Middlewares
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Servir arquivos estáticos do frontend (pasta src)
  app.use(express.static(join(__dirname, '..', 'src')));

  // Rotas da API
  app.use('/api/auth', authRoutes);

  // Rota de health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // 404 para rotas de API não encontradas
  app.use('/api', (req, res) => {
    res.status(404).json({ error: 'Rota não encontrada' });
  });

  // Fallback para SPA — qualquer outra rota retorna o index.html
  app.use((req, res) => {
    res.sendFile(join(__dirname, '..', 'src', 'index.html'));
  });

  return app;
}
