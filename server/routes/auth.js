/**
 * @module routes/auth
 * Rotas de autenticação: cadastro e login de usuários
 * Utiliza bcryptjs para hash de senhas e jsonwebtoken para JWT
 */

import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const router = Router();

// Segredo JWT — em produção, usar variável de ambiente
const JWT_SECRET = process.env.JWT_SECRET || 'agendafacil-secret-key-dev';
const JWT_EXPIRES_IN = '24h';

/**
 * POST /api/auth/register
 * Cadastra um novo usuário no sistema
 * 
 * Body: { name, email, password }
 * Retorna: { message, user: { id, name, email } }
 * 
 * Validações:
 * - Todos os campos são obrigatórios
 * - E-mail deve ser único no sistema
 * - Senha é armazenada com hash bcrypt (salt rounds: 10)
 */
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Validação dos campos obrigatórios
    if (!name || !email || !password) {
      return res.status(400).json({
        error: 'Todos os campos são obrigatórios (name, email, password)',
      });
    }

    // Validação de formato de e-mail
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        error: 'Formato de e-mail inválido',
      });
    }

    // Validação de senha (mínimo 6 caracteres)
    if (password.length < 6) {
      return res.status(400).json({
        error: 'A senha deve ter no mínimo 6 caracteres',
      });
    }

    const db = req.app.get('db');

    // Verificar se o e-mail já está cadastrado
    const existingUser = db.prepare('SELECT id FROM users WHERE email = ?').get(email.toLowerCase().trim());
    if (existingUser) {
      return res.status(409).json({
        error: 'E-mail já cadastrado no sistema',
      });
    }

    // Hash da senha com bcrypt (salt rounds: 10)
    const hashedPassword = await bcrypt.hash(password, 10);

    // Inserir usuário no banco
    const stmt = db.prepare('INSERT INTO users (name, email, password) VALUES (?, ?, ?)');
    const result = stmt.run(name.trim(), email.toLowerCase().trim(), hashedPassword);

    // Gerar token JWT
    const token = jwt.sign(
      { id: result.lastInsertRowid, email: email.toLowerCase().trim() },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    return res.status(201).json({
      message: 'Usuário cadastrado com sucesso',
      user: {
        id: result.lastInsertRowid,
        name: name.trim(),
        email: email.toLowerCase().trim(),
      },
      token,
    });
  } catch (error) {
    console.error('Erro no cadastro:', error);
    return res.status(500).json({
      error: 'Erro interno do servidor',
    });
  }
});

/**
 * POST /api/auth/login
 * Autentica um usuário existente
 * 
 * Body: { email, password }
 * Retorna: { message, user: { id, name, email }, token }
 * 
 * Validações:
 * - E-mail deve existir no sistema
 * - Senha deve corresponder ao hash armazenado
 */
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validação dos campos obrigatórios
    if (!email || !password) {
      return res.status(400).json({
        error: 'E-mail e senha são obrigatórios',
      });
    }

    const db = req.app.get('db');

    // Buscar usuário pelo e-mail
    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email.toLowerCase().trim());
    if (!user) {
      return res.status(401).json({
        error: 'Credenciais inválidas',
      });
    }

    // Comparar senha informada com o hash armazenado
    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      return res.status(401).json({
        error: 'Credenciais inválidas',
      });
    }

    // Gerar token JWT
    const token = jwt.sign(
      { id: user.id, email: user.email },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    return res.status(200).json({
      message: 'Login realizado com sucesso',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
      token,
    });
  } catch (error) {
    console.error('Erro no login:', error);
    return res.status(500).json({
      error: 'Erro interno do servidor',
    });
  }
});

export default router;
