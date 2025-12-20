const request = require('supertest');
const { createApp } = require('../app');

// Mock database pool
const mockPool = {
  query: jest.fn()
};

const app = createApp(mockPool);

beforeEach(() => {
  jest.clearAllMocks();
});

describe('Authentication', () => {
  describe('POST /api/register', () => {
    it('returns 400 if email is missing', async () => {
      const response = await request(app)
        .post('/api/register')
        .send({ password: 'password123' })
        .expect(400);

      expect(response.body.error).toBe('Email and password are required.');
    });

    it('returns 400 if password is missing', async () => {
      const response = await request(app)
        .post('/api/register')
        .send({ email: 'test@example.com' })
        .expect(400);

      expect(response.body.error).toBe('Email and password are required.');
    });

    it('returns 400 if password is too short', async () => {
      const response = await request(app)
        .post('/api/register')
        .send({ email: 'test@example.com', password: '12345' })
        .expect(400);

      expect(response.body.error).toBe('Password must be at least 6 characters.');
    });

    it('returns 409 if user already exists', async () => {
      mockPool.query.mockResolvedValueOnce({ rows: [{ id: '123' }] });

      const response = await request(app)
        .post('/api/register')
        .send({ email: 'existing@example.com', password: 'password123' })
        .expect(409);

      expect(response.body.error).toBe('User with this email already exists.');
    });

    it('returns 201 on successful registration', async () => {
      mockPool.query
        .mockResolvedValueOnce({ rows: [] })
        .mockResolvedValueOnce({
          rows: [{
            id: 'new-user-id',
            email: 'new@example.com',
            created_at: new Date().toISOString()
          }]
        });

      const response = await request(app)
        .post('/api/register')
        .send({ email: 'new@example.com', password: 'password123' })
        .expect(201);

      expect(response.body.message).toBe('User registered successfully.');
      expect(response.body.user.email).toBe('new@example.com');
    });
  });

  describe('POST /api/login', () => {
    it('returns 400 if email is missing', async () => {
      const response = await request(app)
        .post('/api/login')
        .send({ password: 'password123' })
        .expect(400);

      expect(response.body.error).toBe('Email and password are required.');
    });

    it('returns 401 if user not found', async () => {
      mockPool.query.mockResolvedValueOnce({ rows: [] });

      const response = await request(app)
        .post('/api/login')
        .send({ email: 'notfound@example.com', password: 'password123' })
        .expect(401);

      expect(response.body.error).toBe('Invalid email or password.');
    });
  });

  describe('Protected Routes', () => {
    it('returns 401 if no token provided', async () => {
      const response = await request(app)
        .get('/api/me')
        .expect(401);

      expect(response.body.error).toBe('Access denied. No token provided.');
    });

    it('returns 403 if token is invalid', async () => {
      const response = await request(app)
        .get('/api/me')
        .set('Authorization', 'Bearer invalid-token')
        .expect(403);

      expect(response.body.error).toBe('Invalid or expired token.');
    });
  });
});