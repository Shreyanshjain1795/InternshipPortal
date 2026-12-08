const request = require('supertest');
const app = require('../server');
const { registerUser, login, authHeader } = require('./setup');
const User = require('../models/User');

describe('Auth API', () => {
  test('registers a new student and returns a token + safe user object', async () => {
    const res = await registerUser(request(app), { role: 'student' });
    expect(res.status).toBe(201);
    expect(res.body.token).toBeTruthy();
    expect(res.body.user.role).toBe('student');
    expect(res.body.user).not.toHaveProperty('password'); // password must never leak
  });

  test('registers a new recruiter', async () => {
    const res = await registerUser(request(app), { role: 'recruiter', email: 'rec@example.com' });
    expect(res.status).toBe(201);
    expect(res.body.user.role).toBe('recruiter');
  });

  test('rejects duplicate email registration', async () => {
    await registerUser(request(app), {});
    const res = await registerUser(request(app), {});
    expect(res.status).toBe(400);
    expect(res.body.message).toBe('User already exists');
  });

  test('rejects invalid role with 400', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'X', email: 'x@example.com', password: 'password123', role: 'admin',
    });
    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Invalid role');
  });

  test('logs in with correct credentials', async () => {
    await registerUser(request(app), {});
    const res = await login(request(app), 'test@example.com', 'password123');
    expect(res.status).toBe(200);
    expect(res.body.token).toBeTruthy();
    expect(res.body.user.email).toBe('test@example.com');
  });

  test('rejects wrong password', async () => {
    await registerUser(request(app), {});
    const res = await login(request(app), 'test@example.com', 'wrongpass');
    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Invalid credentials');
  });

  test('rejects unknown email', async () => {
    const res = await login(request(app), 'ghost@example.com', 'password123');
    expect(res.status).toBe(400);
  });

  test('passwords are hashed in the database', async () => {
    await registerUser(request(app), {});
    const user = await User.findOne({ email: 'test@example.com' });
    expect(user.password).not.toBe('password123');
    expect(user.password.startsWith('$2')).toBe(true); // bcrypt format
  });

  test('health endpoint responds', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });
});
