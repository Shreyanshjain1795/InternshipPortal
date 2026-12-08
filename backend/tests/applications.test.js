const request = require('supertest');
const app = require('../server');
const { registerUser, authHeader } = require('./setup');

const jobPayload = { title: 'Frontend Intern', company: 'Acme', location: 'Remote', description: 'React work' };

async function seedWorld() {
  const recruiter = await registerUser(request(app), { role: 'recruiter', email: 'rec@example.com' });
  const student = await registerUser(request(app), { role: 'student', email: 'student@example.com' });
  const job = await request(app).post('/api/jobs')
    .set(authHeader(recruiter.body.token)).send(jobPayload);
  return { recruiterToken: recruiter.body.token, studentToken: student.body.token, jobId: job.body._id };
}

describe('Applications API', () => {
  test('student can apply and sees application in /mine', async () => {
    const { studentToken, jobId } = await seedWorld();
    const apply = await request(app).post('/api/applications')
      .set(authHeader(studentToken)).send({ job: jobId, coverLetter: 'I love React' });
    expect(apply.status).toBe(201);
    expect(apply.body.status).toBe('pending');

    const mine = await request(app).get('/api/applications/mine').set(authHeader(studentToken));
    expect(mine.status).toBe(200);
    expect(mine.body).toHaveLength(1);
    expect(mine.body[0].job.title).toBe('Frontend Intern');
    expect(mine.body[0].job).toHaveProperty('company');
  });

  test('student cannot apply twice to the same job (unique index)', async () => {
    const { studentToken, jobId } = await seedWorld();
    await request(app).post('/api/applications')
      .set(authHeader(studentToken)).send({ job: jobId }).expect(201);
    const dup = await request(app).post('/api/applications')
      .set(authHeader(studentToken)).send({ job: jobId });
    expect(dup.status).toBe(400);
    expect(dup.body.message).toBe('Already applied to this job');
  });

  test('recruiters cannot apply for jobs (403)', async () => {
    const { recruiterToken, jobId } = await seedWorld();
    const res = await request(app).post('/api/applications')
      .set(authHeader(recruiterToken)).send({ job: jobId });
    expect(res.status).toBe(403);
  });

  test('recruiter can list applicants for their job', async () => {
    const { recruiterToken, studentToken, jobId } = await seedWorld();
    await request(app).post('/api/applications')
      .set(authHeader(studentToken)).send({ job: jobId }).expect(201);
    const res = await request(app).get(`/api/applications/job/${jobId}`).set(authHeader(recruiterToken));
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].student.email).toBe('student@example.com');
  });

  test('recruiter can update application status', async () => {
    const { recruiterToken, studentToken, jobId } = await seedWorld();
    const application = await request(app).post('/api/applications')
      .set(authHeader(studentToken)).send({ job: jobId }).expect(201);
    const res = await request(app).put(`/api/applications/${application.body._id}/status`)
      .set(authHeader(recruiterToken)).send({ status: 'accepted' });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('accepted');
  });

  test('application status endpoint requires auth', async () => {
    const res = await request(app).put('/api/applications/64ad9e4b6f5a2c1f34d00100/status')
      .send({ status: 'accepted' });
    expect(res.status).toBe(401);
  });
});
