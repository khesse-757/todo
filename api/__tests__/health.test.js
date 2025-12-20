const request = require('supertest');
const { createApp } = require('../app');

// Create app with null pool (health check doesn't need DB)
const app = createApp(null);

describe('Health Check', () => {
  it('GET /api/health returns status ok', async () => {
    const response = await request(app)
      .get('/api/health')
      .expect('Content-Type', /json/)
      .expect(200);

    expect(response.body.status).toBe('ok');
    expect(response.body.message).toBe('API is running');
    expect(response.body.timestamp).toBeDefined();
  });
});