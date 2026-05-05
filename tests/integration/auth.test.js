/**
 * @module tests/integration/auth.test
 * Testes de integração para os fluxos de autenticação
 *
 * Estes testes validam o funcionamento real da aplicação,
 * utilizando requisições HTTP via supertest e banco de dados
 * SQLite em memória (sem mocks para persistência).
 *
 * Cenários obrigatórios:
 * 1. Cadastro de usuário com sucesso
 * 2. Tentativa de cadastro com e-mail já existente
 * 3. Login com credenciais válidas
 * 4. Login com credenciais inválidas
 */

import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../../server/app.js';
import { createDatabase } from '../../server/database.js';

// ─── Setup ───
let app;
let db;

beforeAll(() => {
  // Criar banco de dados SQLite em memória para testes
  // Não usa mocks — é um banco SQLite real, apenas em memória
  db = createDatabase(':memory:');
  app = createApp(db);
});

afterAll(() => {
  // Fechar conexão com o banco após todos os testes
  if (db) db.close();
});

beforeEach(() => {
  // Limpar tabela de usuários antes de cada teste
  // Garante isolamento entre os testes
  db.exec('DELETE FROM users');
});

// ─── Dados de teste ───
const validUser = {
  name: 'João da Silva',
  email: 'joao@teste.com',
  password: 'senha123',
};

// ══════════════════════════════════════
// CENÁRIO 1: Cadastro de usuário com sucesso
// ══════════════════════════════════════
describe('POST /api/auth/register', () => {
  it('deve cadastrar um novo usuário com sucesso', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send(validUser)
      .expect('Content-Type', /json/)
      .expect(201);

    // Verifica a resposta
    expect(response.body.message).toBe('Usuário cadastrado com sucesso');
    expect(response.body.user).toBeDefined();
    expect(response.body.user.id).toBeDefined();
    expect(response.body.user.name).toBe('João da Silva');
    expect(response.body.user.email).toBe('joao@teste.com');
    expect(response.body.token).toBeDefined();

    // Verifica que a senha NÃO é retornada na resposta
    expect(response.body.user.password).toBeUndefined();

    // Verifica que o usuário foi realmente persistido no banco
    const userInDb = db.prepare('SELECT * FROM users WHERE email = ?').get('joao@teste.com');
    expect(userInDb).toBeDefined();
    expect(userInDb.name).toBe('João da Silva');
    expect(userInDb.email).toBe('joao@teste.com');

    // Verifica que a senha foi armazenada com hash (não em texto plano)
    expect(userInDb.password).not.toBe('senha123');
    expect(userInDb.password).toMatch(/^\$2[aby]?\$/); // Padrão bcrypt
  });

  // ══════════════════════════════════════
  // CENÁRIO 2: Cadastro com e-mail já existente
  // ══════════════════════════════════════
  it('deve rejeitar cadastro com e-mail já existente', async () => {
    // Primeiro cadastro — deve funcionar
    await request(app)
      .post('/api/auth/register')
      .send(validUser)
      .expect(201);

    // Segundo cadastro com mesmo e-mail — deve falhar
    const response = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Outro Usuário',
        email: 'joao@teste.com', // Mesmo e-mail
        password: 'outrasenha123',
      })
      .expect('Content-Type', /json/)
      .expect(409);

    expect(response.body.error).toBe('E-mail já cadastrado no sistema');

    // Verifica que só existe 1 usuário no banco
    const count = db.prepare('SELECT COUNT(*) as total FROM users').get();
    expect(count.total).toBe(1);
  });

  it('deve rejeitar cadastro sem campos obrigatórios', async () => {
    // Sem nome
    const res1 = await request(app)
      .post('/api/auth/register')
      .send({ email: 'test@test.com', password: '123456' })
      .expect(400);
    expect(res1.body.error).toContain('obrigatórios');

    // Sem email
    const res2 = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Test', password: '123456' })
      .expect(400);
    expect(res2.body.error).toContain('obrigatórios');

    // Sem senha
    const res3 = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Test', email: 'test@test.com' })
      .expect(400);
    expect(res3.body.error).toContain('obrigatórios');
  });

  it('deve rejeitar cadastro com e-mail inválido', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Test User', email: 'emailinvalido', password: '123456' })
      .expect(400);

    expect(response.body.error).toContain('e-mail inválido');
  });

  it('deve rejeitar cadastro com senha muito curta', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Test User', email: 'test@test.com', password: '123' })
      .expect(400);

    expect(response.body.error).toContain('mínimo 6 caracteres');
  });

  it('deve tratar e-mails como case-insensitive', async () => {
    // Cadastrar com letra minúscula
    await request(app)
      .post('/api/auth/register')
      .send({ name: 'Test', email: 'JOAO@TESTE.COM', password: '123456' })
      .expect(201);

    // Tentar cadastrar com letra maiúscula — deve falhar (mesmo e-mail)
    const response = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Test 2', email: 'joao@teste.com', password: '654321' })
      .expect(409);

    expect(response.body.error).toBe('E-mail já cadastrado no sistema');
  });
});

// ══════════════════════════════════════
// CENÁRIOS 3 e 4: Login
// ══════════════════════════════════════
describe('POST /api/auth/login', () => {
  // Antes de cada teste de login, cadastrar um usuário
  beforeEach(async () => {
    await request(app)
      .post('/api/auth/register')
      .send(validUser);
  });

  // ══════════════════════════════════════
  // CENÁRIO 3: Login com credenciais válidas
  // ══════════════════════════════════════
  it('deve fazer login com credenciais válidas', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'joao@teste.com',
        password: 'senha123',
      })
      .expect('Content-Type', /json/)
      .expect(200);

    // Verifica a resposta
    expect(response.body.message).toBe('Login realizado com sucesso');
    expect(response.body.user).toBeDefined();
    expect(response.body.user.id).toBeDefined();
    expect(response.body.user.name).toBe('João da Silva');
    expect(response.body.user.email).toBe('joao@teste.com');
    expect(response.body.token).toBeDefined();

    // Verifica que o token JWT é válido (tem 3 partes separadas por ponto)
    const tokenParts = response.body.token.split('.');
    expect(tokenParts).toHaveLength(3);

    // Verifica que a senha NÃO é retornada
    expect(response.body.user.password).toBeUndefined();
  });

  // ══════════════════════════════════════
  // CENÁRIO 4: Login com credenciais inválidas
  // ══════════════════════════════════════
  it('deve rejeitar login com senha incorreta', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'joao@teste.com',
        password: 'senhaerrada',
      })
      .expect('Content-Type', /json/)
      .expect(401);

    expect(response.body.error).toBe('Credenciais inválidas');
    // Não deve retornar token
    expect(response.body.token).toBeUndefined();
  });

  it('deve rejeitar login com e-mail inexistente', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'naoexiste@teste.com',
        password: 'senha123',
      })
      .expect('Content-Type', /json/)
      .expect(401);

    expect(response.body.error).toBe('Credenciais inválidas');
  });

  it('deve rejeitar login sem campos obrigatórios', async () => {
    // Sem email
    const res1 = await request(app)
      .post('/api/auth/login')
      .send({ password: '123456' })
      .expect(400);
    expect(res1.body.error).toContain('obrigatórios');

    // Sem senha
    const res2 = await request(app)
      .post('/api/auth/login')
      .send({ email: 'joao@teste.com' })
      .expect(400);
    expect(res2.body.error).toContain('obrigatórios');
  });

  it('deve fazer login case-insensitive no e-mail', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'JOAO@TESTE.COM',
        password: 'senha123',
      })
      .expect(200);

    expect(response.body.message).toBe('Login realizado com sucesso');
    expect(response.body.token).toBeDefined();
  });
});

// ══════════════════════════════════════
// Health Check
// ══════════════════════════════════════
describe('GET /api/health', () => {
  it('deve retornar status ok', async () => {
    const response = await request(app)
      .get('/api/health')
      .expect(200);

    expect(response.body.status).toBe('ok');
    expect(response.body.timestamp).toBeDefined();
  });
});
