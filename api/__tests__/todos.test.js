const request = require('supertest');
const jwt = require('jsonwebtoken');
const { createApp } = require('../app');

const JWT_SECRET = process.env.JWT_SECRET || 'test-secret';

// Mock database pool
const mockPool = {
  query: jest.fn()
};

const app = createApp(mockPool);

// Generate valid test token
const testUser = { userId: 'test-user-id', email: 'test@example.com' };
const validToken = jwt.sign(testUser, JWT_SECRET, { expiresIn: '1h' });

beforeEach(() => {
  jest.clearAllMocks();
});

describe('Todos', () => {
  describe('GET /api/todos', () => {
    it('returns todos for authenticated user', async () => {
      const mockTodos = [
        { id: '1', title: 'Test todo 1', completed: false },
        { id: '2', title: 'Test todo 2', completed: true }
      ];
      mockPool.query.mockResolvedValueOnce({ rows: mockTodos });

      const response = await request(app)
        .get('/api/todos')
        .set('Authorization', `Bearer ${validToken}`)
        .expect(200);

      expect(response.body).toEqual(mockTodos);
      expect(mockPool.query).toHaveBeenCalledWith(
        expect.stringContaining('SELECT'),
        [testUser.userId]
      );
    });

    it('returns 401 without token', async () => {
      await request(app)
        .get('/api/todos')
        .expect(401);
    });
  });

  describe('POST /api/todos', () => {
    it('creates a new todo', async () => {
      const newTodo = {
        id: 'new-id',
        user_id: testUser.userId,
        title: 'New todo',
        completed: false
      };
      mockPool.query.mockResolvedValueOnce({ rows: [newTodo] });

      const response = await request(app)
        .post('/api/todos')
        .set('Authorization', `Bearer ${validToken}`)
        .send({ title: 'New todo' })
        .expect(201);

      expect(response.body.title).toBe('New todo');
      expect(response.body.completed).toBe(false);
    });

    it('returns 400 if title is missing', async () => {
      const response = await request(app)
        .post('/api/todos')
        .set('Authorization', `Bearer ${validToken}`)
        .send({})
        .expect(400);

      expect(response.body.error).toBe('Title is required.');
    });

    it('returns 400 if title is empty', async () => {
      const response = await request(app)
        .post('/api/todos')
        .set('Authorization', `Bearer ${validToken}`)
        .send({ title: '   ' })
        .expect(400);

      expect(response.body.error).toBe('Title is required.');
    });
  });

  describe('PUT /api/todos/:id', () => {
    it('updates todo completion status', async () => {
      const updatedTodo = {
        id: 'todo-id',
        title: 'Test todo',
        completed: true
      };
      mockPool.query
        .mockResolvedValueOnce({ rows: [{ id: 'todo-id' }] })
        .mockResolvedValueOnce({ rows: [updatedTodo] });

      const response = await request(app)
        .put('/api/todos/todo-id')
        .set('Authorization', `Bearer ${validToken}`)
        .send({ completed: true })
        .expect(200);

      expect(response.body.completed).toBe(true);
    });

    it('returns 404 if todo not found', async () => {
      mockPool.query.mockResolvedValueOnce({ rows: [] });

      const response = await request(app)
        .put('/api/todos/nonexistent')
        .set('Authorization', `Bearer ${validToken}`)
        .send({ completed: true })
        .expect(404);

      expect(response.body.error).toBe('Todo not found.');
    });
  });

  describe('DELETE /api/todos/:id', () => {
    it('deletes a todo', async () => {
      const deletedTodo = { id: 'todo-id', title: 'Deleted todo' };
      mockPool.query.mockResolvedValueOnce({ rows: [deletedTodo] });

      const response = await request(app)
        .delete('/api/todos/todo-id')
        .set('Authorization', `Bearer ${validToken}`)
        .expect(200);

      expect(response.body.message).toBe('Todo deleted.');
      expect(response.body.todo.id).toBe('todo-id');
    });

    it('returns 404 if todo not found', async () => {
      mockPool.query.mockResolvedValueOnce({ rows: [] });

      const response = await request(app)
        .delete('/api/todos/nonexistent')
        .set('Authorization', `Bearer ${validToken}`)
        .expect(404);

      expect(response.body.error).toBe('Todo not found.');
    });
  });
});