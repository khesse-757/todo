/**
 * @fileoverview Express application module for the Todo API.
 * @module app
 */

const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

/** @constant {string} JWT_SECRET - Secret key for signing JWT tokens */
const JWT_SECRET = process.env.JWT_SECRET || 'test-secret';

/** @constant {string} JWT_EXPIRES_IN - JWT token expiration time */
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '24h';

/** @constant {number} SALT_ROUNDS - Number of bcrypt salt rounds */
const SALT_ROUNDS = 10;

/**
 * Creates and configures the Express application.
 * @param {Object} pool - PostgreSQL connection pool
 * @returns {Object} Configured Express application
 */
const createApp = (pool) => {
  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json());

  /**
   * Authentication middleware that verifies JWT tokens.
   * Extracts user information from valid tokens and attaches to request.
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @param {Function} next - Express next middleware function
   * @returns {void}
   */
  const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({ error: 'Access denied. No token provided.' });
    }

    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      req.user = decoded;
      next();
    } catch (err) {
      return res.status(403).json({ error: 'Invalid or expired token.' });
    }
  };

  /**
   * Health check endpoint.
   * @name GET /api/health
   * @function
   * @returns {Object} Status object with ok status, message, and timestamp
   * @example
   * // Response
   * {
   *   "status": "ok",
   *   "message": "API is running",
   *   "timestamp": "2024-01-01T00:00:00.000Z"
   * }
   */
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      message: 'API is running',
      timestamp: new Date().toISOString()
    });
  });

  /**
   * Register a new user.
   * @name POST /api/register
   * @function
   * @param {string} req.body.email - User's email address
   * @param {string} req.body.password - User's password (min 6 characters)
   * @param {string} req.body.captchaToken - Cloudflare Turnstile token
   * @returns {Object} Success message and user data
   * @throws {400} Email and password are required
   * @throws {400} Password must be at least 6 characters
   * @throws {400} CAPTCHA verification failed
   * @throws {409} User with this email already exists
   * // Request body
   * {
   *   "email": "user@example.com",
   *   "password": "password123"
   * }
   * // Response
   * {
   *   "message": "User registered successfully.",
   *   "user": {
   *     "id": "uuid",
   *     "email": "user@example.com",
   *     "created_at": "2024-01-01T00:00:00.000Z"
   *   }
   * }
   */
app.post('/api/register', async (req, res) => {
    try {
      const { email, password, captchaToken } = req.body;

      if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required.' });
      }

      if (password.length < 6) {
        return res.status(400).json({ error: 'Password must be at least 6 characters.' });
      }

      // Verify Turnstile CAPTCHA
      const turnstileSecret = process.env.TURNSTILE_SECRET_KEY;
      if (turnstileSecret && turnstileSecret !== 'your_turnstile_secret_key') {
        if (!captchaToken) {
          return res.status(400).json({ error: 'CAPTCHA verification required.' });
        }

        const verifyResponse = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams({
            secret: turnstileSecret,
            response: captchaToken
          })
        });

        const verifyResult = await verifyResponse.json();

        if (!verifyResult.success) {
          console.log('CAPTCHA verification failed:', verifyResult);
          return res.status(400).json({ error: 'CAPTCHA verification failed. Please try again.' });
        }
      }

      const existingUser = await pool.query(
        'SELECT id FROM users WHERE email = $1',
        [email.toLowerCase()]
      );

      if (existingUser.rows.length > 0) {
        return res.status(409).json({ error: 'User with this email already exists.' });
      }

      const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

      const result = await pool.query(
        'INSERT INTO users (email, password_hash) VALUES ($1, $2) RETURNING id, email, created_at',
        [email.toLowerCase(), passwordHash]
      );

      const newUser = result.rows[0];

      console.log(`✅ New user registered: ${newUser.email}`);

      res.status(201).json({
        message: 'User registered successfully.',
        user: {
          id: newUser.id,
          email: newUser.email,
          created_at: newUser.created_at
        }
      });

    } catch (err) {
      console.error('Error registering user:', err);
      res.status(500).json({ error: 'Failed to register user.' });
    }
  });

  /**
   * Authenticate user and return JWT token.
   * @name POST /api/login
   * @function
   * @param {string} req.body.email - User's email address
   * @param {string} req.body.password - User's password
   * @returns {Object} Success message, JWT token, and user data
   * @throws {400} Email and password are required
   * @throws {401} Invalid email or password
   * @example
   * // Request body
   * {
   *   "email": "user@example.com",
   *   "password": "password123"
   * }
   * // Response
   * {
   *   "message": "Login successful.",
   *   "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
   *   "user": {
   *     "id": "uuid",
   *     "email": "user@example.com"
   *   }
   * }
   */
  app.post('/api/login', async (req, res) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required.' });
      }

      const result = await pool.query(
        'SELECT id, email, password_hash FROM users WHERE email = $1',
        [email.toLowerCase()]
      );

      if (result.rows.length === 0) {
        return res.status(401).json({ error: 'Invalid email or password.' });
      }

      const user = result.rows[0];
      const validPassword = await bcrypt.compare(password, user.password_hash);

      if (!validPassword) {
        return res.status(401).json({ error: 'Invalid email or password.' });
      }

      const token = jwt.sign(
        { userId: user.id, email: user.email },
        JWT_SECRET,
        { expiresIn: JWT_EXPIRES_IN }
      );

      console.log(`✅ User logged in: ${user.email}`);

      res.json({
        message: 'Login successful.',
        token: token,
        user: {
          id: user.id,
          email: user.email
        }
      });

    } catch (err) {
      console.error('Error logging in:', err);
      res.status(500).json({ error: 'Failed to login.' });
    }
  });

  /**
   * Get current authenticated user's information.
   * @name GET /api/me
   * @function
   * @requires Authentication
   * @returns {Object} User data
   * @throws {401} Access denied. No token provided.
   * @throws {403} Invalid or expired token.
   * @throws {404} User not found.
   */
  app.get('/api/me', authenticateToken, async (req, res) => {
    try {
      const result = await pool.query(
        'SELECT id, email, created_at FROM users WHERE id = $1',
        [req.user.userId]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'User not found.' });
      }

      res.json({ user: result.rows[0] });

    } catch (err) {
      console.error('Error fetching user:', err);
      res.status(500).json({ error: 'Failed to fetch user.' });
    }
  });

  /**
   * Get all todos for authenticated user.
   * @name GET /api/todos
   * @function
   * @requires Authentication
   * @returns {Array<Object>} Array of todo objects
   * @example
   * // Response
   * [
   *   {
   *     "id": "uuid",
   *     "user_id": "uuid",
   *     "title": "Buy groceries",
   *     "completed": false,
   *     "created_at": "2024-01-01T00:00:00.000Z",
   *     "updated_at": "2024-01-01T00:00:00.000Z"
   *   }
   * ]
   */
  app.get('/api/todos', authenticateToken, async (req, res) => {
    try {
      const result = await pool.query(
        'SELECT * FROM todos WHERE user_id = $1 ORDER BY created_at DESC',
        [req.user.userId]
      );
      res.json(result.rows);
    } catch (err) {
      console.error('Error fetching todos:', err);
      res.status(500).json({ error: 'Failed to fetch todos.' });
    }
  });

  /**
   * Create a new todo for authenticated user.
   * @name POST /api/todos
   * @function
   * @requires Authentication
   * @param {string} req.body.title - Todo title
   * @returns {Object} Created todo object
   * @throws {400} Title is required
   * @example
   * // Request body
   * {
   *   "title": "Buy groceries"
   * }
   * // Response
   * {
   *   "id": "uuid",
   *   "user_id": "uuid",
   *   "title": "Buy groceries",
   *   "completed": false,
   *   "created_at": "2024-01-01T00:00:00.000Z",
   *   "updated_at": "2024-01-01T00:00:00.000Z"
   * }
   */
  app.post('/api/todos', authenticateToken, async (req, res) => {
    try {
      const { title } = req.body;

      if (!title || !title.trim()) {
        return res.status(400).json({ error: 'Title is required.' });
      }

      const result = await pool.query(
        'INSERT INTO todos (user_id, title, completed) VALUES ($1, $2, $3) RETURNING *',
        [req.user.userId, title.trim(), false]
      );

      res.status(201).json(result.rows[0]);

    } catch (err) {
      console.error('Error creating todo:', err);
      res.status(500).json({ error: 'Failed to create todo.' });
    }
  });

  /**
   * Update a todo (title or completion status).
   * @name PUT /api/todos/:id
   * @function
   * @requires Authentication
   * @param {string} req.params.id - Todo ID
   * @param {boolean} [req.body.completed] - Completion status
   * @param {string} [req.body.title] - New title
   * @returns {Object} Updated todo object
   * @throws {404} Todo not found
   */
  app.put('/api/todos/:id', authenticateToken, async (req, res) => {
    try {
      const { id } = req.params;
      const { completed, title } = req.body;

      const todoCheck = await pool.query(
        'SELECT id FROM todos WHERE id = $1 AND user_id = $2',
        [id, req.user.userId]
      );

      if (todoCheck.rows.length === 0) {
        return res.status(404).json({ error: 'Todo not found.' });
      }

      let query, params;
      if (title !== undefined && completed !== undefined) {
        query = 'UPDATE todos SET title = $1, completed = $2, updated_at = CURRENT_TIMESTAMP WHERE id = $3 AND user_id = $4 RETURNING *';
        params = [title, completed, id, req.user.userId];
      } else if (title !== undefined) {
        query = 'UPDATE todos SET title = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 AND user_id = $3 RETURNING *';
        params = [title, id, req.user.userId];
      } else {
        query = 'UPDATE todos SET completed = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 AND user_id = $3 RETURNING *';
        params = [completed, id, req.user.userId];
      }

      const result = await pool.query(query, params);
      res.json(result.rows[0]);

    } catch (err) {
      console.error('Error updating todo:', err);
      res.status(500).json({ error: 'Failed to update todo.' });
    }
  });

  /**
   * Delete a todo.
   * @name DELETE /api/todos/:id
   * @function
   * @requires Authentication
   * @param {string} req.params.id - Todo ID
   * @returns {Object} Success message and deleted todo
   * @throws {404} Todo not found
   */
  app.delete('/api/todos/:id', authenticateToken, async (req, res) => {
    try {
      const { id } = req.params;

      const result = await pool.query(
        'DELETE FROM todos WHERE id = $1 AND user_id = $2 RETURNING *',
        [id, req.user.userId]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'Todo not found.' });
      }

      res.json({ message: 'Todo deleted.', todo: result.rows[0] });

    } catch (err) {
      console.error('Error deleting todo:', err);
      res.status(500).json({ error: 'Failed to delete todo.' });
    }
  });

  return app;
};

module.exports = { createApp };