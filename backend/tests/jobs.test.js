const request = require('supertest');
const app = require('../server');
const { registerUser, authHeader } = require('./setup');

const makeRecruiter = async () => {
  const res = await registerUser(request(app), { role: 'recruiter', email: 'rec@example.com' });
  return res.body.token;
};

const jobPayload = { title: 'Frontend Intern', company: 'Acme', location: 'Remote', description: 'React work' };

describe('Jobs API', () => {
  test('GET /api/jobs is public and returns only open jobs', async () => {
    const token = await makeRecruiter();
    await request(app).post('/api/jobs').set(authHeader(token)).send(jobPayload).expect(201);
    await request(app).post('/api/jobs').set(authHeader(token))
      .send({ ...jobPayload, title: 'Closed Job', isOpen: false }).expect(201);

    const res = await request(app).get('/api/jobs');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].title).toBe('Frontend Intern');
  });

  test('POST /api/jobs requires auth', async () => {
    const res = await request(app).post('/api/jobs').send(jobPayload);
    expect(res.status).toBe(401);
  });

  test('students cannot create jobs (403)', async () => {
    const student = await registerUser(request(app), {});
    const res = await request(app).post('/api/jobs').set(authHeader(student.body.token)).send(jobPayload);
    expect(res.status).toBe(403);
  });

  test('recruiter can create and fetch own jobs via /recruiter/mine', async () => {
    const token = await makeRecruiter();
    await request(app).post('/api/jobs').set(authHeader(token)).send(jobPayload).expect(201);
    const res = await request(app).get('/api/jobs/recruiter/mine').set(authHeader(token));
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
  });

  test('recruiter can update only their own job', async () => {
    const tokenA = await makeRecruiter();
    const other = await registerUser(request(app), { role: 'recruiter', email: 'other@example.com' });
    const job = await request(app).post('/api/jobs').set(authHeader(tokenA)).send(jobPayload);
    const jobId = job.body._id;

    // other recruiter cannot update
    const forbidden = await request(app).put(`/api/jobs/${jobId}`)
      .set(authHeader(other.body.token)).send({ title: 'Hacked' });
    expect(forbidden.status).toBe(404); // current behavior: not found or unauthorized

    // owner can update
    const ok = await request(app).put(`/api/jobs/${jobId}`)
      .set(authHeader(tokenA)).send({ title: 'Senior Frontend Intern' });
    expect(ok.status).toBe(200);
    expect(ok.body.title).toBe('Senior Frontend Intern');
  });

  test('recruiter can delete only their own job', async () => {
    const tokenA = await makeRecruiter();
    const other = await registerUser(request(app), { role: 'recruiter', email: 'other@example.com' });
    const job = await request(app).post('/api/jobs').set(authHeader(tokenA)).send(jobPayload);
    const jobId = job.body._id;

    await request(app).delete(`/api/jobs/${jobId}`).set(authHeader(other.body.token)).expect(404);
    await request(app).delete(`/api/jobs/${jobId}`).set(authHeader(tokenA)).expect(200);
    await request(app).get(`/api/jobs/${jobId}`).expect(404);
  });

  test('search filter matches title case-insensitively', async () => {
    const token = await makeRecruiter();
    await request(app).post('/api/jobs').set(authHeader(token)).send(jobPayload).expect(201);
    const res = await request(app).get('/api/jobs?search=frontend');
    expect(res.body).toHaveLength(1);
    const none = await request(app).get('/api/jobs?search=nonexistent');
    expect(none.body).toHaveLength(0);
  });

  test('GET /api/jobs/:id returns 404 for unknown id', async () => {
    const res = await request(app).get('/api/jobs/64ad9e4b6f5a2c1f34d00100');
    expect(res.status).toBe(404);
  });
});
