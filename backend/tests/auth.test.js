const request = require('supertest');
const app = require('../app');
const User = require('../models/User');

describe('Authentication API (/api/auth)', () => {
  const sampleUser = {
    name: 'Aarav Sharma',
    email: 'aarav@example.com',
    password: 'password123',
    confirmPassword: 'password123',
  };

  describe('POST /api/auth/register', () => {
    it('registers a new user, hashes password, and returns JWT without exposing password', async () => {
      const res = await request(app).post('/api/auth/register').send(sampleUser);

      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.token).toBeDefined();
      expect(res.body.user).toMatchObject({
        name: sampleUser.name,
        email: sampleUser.email,
      });
      expect(res.body.user.password).toBeUndefined();

      const dbUser = await User.findOne({ email: sampleUser.email }).select('+password');
      expect(dbUser).not.toBeNull();
      expect(dbUser.password).not.toBe(sampleUser.password);
    });

    it('rejects duplicate email registration with 409', async () => {
      await request(app).post('/api/auth/register').send(sampleUser);
      const res = await request(app).post('/api/auth/register').send(sampleUser);

      expect(res.statusCode).toBe(409);
      expect(res.body.success).toBe(false);
    });

    it('rejects invalid input and mismatched passwords with 400', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'A',
        email: 'not-an-email',
        password: '123',
        confirmPassword: '456',
      });

      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
      expect(Array.isArray(res.body.errors)).toBe(true);
    });
  });

  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      await request(app).post('/api/auth/register').send(sampleUser);
    });

    it('logs in a registered user with valid credentials', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: sampleUser.email,
        password: sampleUser.password,
      });

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.token).toBeDefined();
      expect(res.body.user.email).toBe(sampleUser.email);
      expect(res.body.user.password).toBeUndefined();
    });

    it('rejects invalid login credentials with 401', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: sampleUser.email,
        password: 'wrongpassword',
      });

      expect(res.statusCode).toBe(401);
      expect(res.body.success).toBe(false);
    });
  });

  describe('GET /api/auth/me & profile updates', () => {
    it('rejects unauthenticated access with 401', async () => {
      const res = await request(app).get('/api/auth/me');
      expect(res.statusCode).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('returns the current user profile with valid token', async () => {
      const reg = await request(app).post('/api/auth/register').send(sampleUser);
      const token = reg.body.token;

      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${token}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.user.email).toBe(sampleUser.email);
      expect(res.body.user.password).toBeUndefined();
    });

    it('updates profile name and changes password successfully', async () => {
      const reg = await request(app).post('/api/auth/register').send(sampleUser);
      const token = reg.body.token;

      const updateRes = await request(app)
        .put('/api/auth/me')
        .set('Authorization', `Bearer ${token}`)
        .send({ name: 'Aarav K. Sharma' });

      expect(updateRes.statusCode).toBe(200);
      expect(updateRes.body.user.name).toBe('Aarav K. Sharma');

      const pwdRes = await request(app)
        .put('/api/auth/password')
        .set('Authorization', `Bearer ${token}`)
        .send({
          currentPassword: 'password123',
          newPassword: 'newpassword456',
          confirmNewPassword: 'newpassword456',
        });

      expect(pwdRes.statusCode).toBe(200);

      const loginNew = await request(app).post('/api/auth/login').send({
        email: sampleUser.email,
        password: 'newpassword456',
      });
      expect(loginNew.statusCode).toBe(200);
    });
  });
});
