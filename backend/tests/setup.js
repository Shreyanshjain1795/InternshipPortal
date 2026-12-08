const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongo;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create({ binary: { version: '7.0.14' } });
  await mongoose.connect(mongo.getUri());
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongo) await mongo.stop();
});

afterEach(async () => {
  const collections = await mongoose.connection.db.collections();
  for (const c of collections) await c.deleteMany({});
});

const registerUser = async (request, { role = 'student', email = 'test@example.com' } = {}) =>
  request.post('/api/auth/register').send({
    name: 'Test User',
    email,
    password: 'password123',
    role,
  });

const login = async (request, email, password) =>
  request.post('/api/auth/login').send({ email, password });

const authHeader = (token) => ({ Authorization: `Bearer ${token}` });

module.exports = { registerUser, login, authHeader };
