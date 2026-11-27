const request = require('supertest');
const app = require('../app');
require('./setup');

describe('Authentication API Endpoints', () => {
  const testStudent = {
    name: 'Test Student',
    email: 'test.student@campus.edu',
    password: 'Password123!',
    confirmPassword: 'Password123!',
    college: 'Apex University of Technology',
    department: 'Computer Science',
    academicYear: '2nd Year',
  };

  test('POST /api/auth/register should register a new student and set cookie', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send(testStudent);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.user).toBeDefined();
    expect(res.body.user.email).toBe(testStudent.email);
    expect(res.body.user.passwordHash).toBeUndefined(); // Sensitive data omitted
    expect(res.headers['set-cookie']).toBeDefined();
  });

  test('POST /api/auth/register should reject duplicate email', async () => {
    await request(app).post('/api/auth/register').send(testStudent);

    const res = await request(app)
      .post('/api/auth/register')
      .send(testStudent);

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  test('POST /api/auth/login should authenticate registered student', async () => {
    await request(app).post('/api/auth/register').send(testStudent);

    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: testStudent.email,
        password: testStudent.password,
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.token).toBeDefined();
  });

  test('POST /api/auth/login should reject incorrect password', async () => {
    await request(app).post('/api/auth/register').send(testStudent);

    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: testStudent.email,
        password: 'WrongPassword!',
      });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  test('GET /api/auth/me should restore authenticated session', async () => {
    const regRes = await request(app).post('/api/auth/register').send(testStudent);
    const token = regRes.body.token;

    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.user.email).toBe(testStudent.email);
  });

  test('POST /api/auth/logout should clear session', async () => {
    const res = await request(app).post('/api/auth/logout');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });
});
