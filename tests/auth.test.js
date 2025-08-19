const request = require('supertest');
const bcrypt = require('bcrypt');

// Mock bcrypt
jest.mock('bcrypt');
bcrypt.hash.mockResolvedValue('hashed_password');
bcrypt.compare.mockResolvedValue(true);

// Mock models
jest.mock('../models/user', () => ({
  findOne: jest.fn(),
  create: jest.fn(),
  findById: jest.fn(),
  findByIdAndUpdate: jest.fn()
}));

jest.mock('../middlewares/authMiddleware', () => ({
  requireAuth: (req, res, next) => {
    if (!req.headers['x-test-auth']) return res.status(401).json({ success: false, message: 'Unauthorized' });
    req.user = { _id: '1', role: req.headers['x-test-role'] || 'customer' };
    next();
  },
  requireAdmin: (req, res, next) => {
    if (!req.user || req.user.role !== 'admin') return res.status(403).json({ success: false, message: 'Forbidden' });
    next();
  }
}));

const app = require('../app');

describe('User Authentication Validation Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('User Registration Validation', () => {
    test('rejects empty username', async () => {
      const res = await request(app)
        .post('/auth/register')
        .send({
          username: '',
          email: 'test@example.com',
          password: 'Password123!',
          name: 'Test User'
        });
      
      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });

    test('rejects username too short', async () => {
      const res = await request(app)
        .post('/auth/register')
        .send({
          username: 'ab',
          email: 'test@example.com',
          password: 'Password123!',
          name: 'Test User'
        });
      
      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });

    test('rejects username too long', async () => {
      const res = await request(app)
        .post('/auth/register')
        .send({
          username: 'a'.repeat(31),
          email: 'test@example.com',
          password: 'Password123!',
          name: 'Test User'
        });
      
      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });

    test('rejects invalid email format', async () => {
      const res = await request(app)
        .post('/auth/register')
        .send({
          username: 'testuser',
          email: 'invalid-email',
          password: 'Password123!',
          name: 'Test User'
        });
      
      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });

    test('rejects empty email', async () => {
      const res = await request(app)
        .post('/auth/register')
        .send({
          username: 'testuser',
          email: '',
          password: 'Password123!',
          name: 'Test User'
        });
      
      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });

    test('rejects password too short', async () => {
      const res = await request(app)
        .post('/auth/register')
        .send({
          username: 'testuser',
          email: 'test@example.com',
          password: '123',
          name: 'Test User'
        });
      
      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });

    test('rejects empty password', async () => {
      const res = await request(app)
        .post('/auth/register')
        .send({
          username: 'testuser',
          email: 'test@example.com',
          password: '',
          name: 'Test User'
        });
      
      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });

    test('rejects empty name', async () => {
      const res = await request(app)
        .post('/auth/register')
        .send({
          username: 'testuser',
          email: 'test@example.com',
          password: 'Password123!',
          name: ''
        });
      
      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });

    test('rejects name too long', async () => {
      const res = await request(app)
        .post('/auth/register')
        .send({
          username: 'testuser',
          email: 'test@example.com',
          password: 'Password123!',
          name: 'a'.repeat(101)
        });
      
      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });

    test('rejects missing required fields', async () => {
      const res = await request(app)
        .post('/auth/register')
        .send({
          username: 'testuser'
        });
      
      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe('User Login Validation', () => {
    test('rejects empty username/email', async () => {
      const res = await request(app)
        .post('/auth/login')
        .send({
          identifier: '',
          password: 'Password123!'
        });
      
      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });

    test('rejects empty password', async () => {
      const res = await request(app)
        .post('/auth/login')
        .send({
          identifier: 'testuser',
          password: ''
        });
      
      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });

    test('rejects missing credentials', async () => {
      const res = await request(app)
        .post('/auth/login')
        .send({});
      
      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });

    test('rejects invalid identifier format', async () => {
      const res = await request(app)
        .post('/auth/login')
        .send({
          identifier: 'a'.repeat(100),
          password: 'Password123!'
        });
      
      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe('Password Reset Validation', () => {
    test('rejects empty identifier for forgot password', async () => {
      const res = await request(app)
        .post('/auth/forgot-password')
        .send({
          identifier: ''
        });
      
      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });

    test('rejects invalid email format for forgot password', async () => {
      const res = await request(app)
        .post('/auth/forgot-password')
        .send({
          identifier: 'invalid-email'
        });
      
      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });

    test('rejects empty OTP', async () => {
      const res = await request(app)
        .post('/auth/verify-otp')
        .send({
          identifier: 'test@example.com',
          otp: ''
        });
      
      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });

    test('rejects invalid OTP format', async () => {
      const res = await request(app)
        .post('/auth/verify-otp')
        .send({
          identifier: 'test@example.com',
          otp: '12345' // Should be 6 digits
        });
      
      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });

    test('rejects empty new password', async () => {
      const res = await request(app)
        .post('/auth/reset-password')
        .send({
          identifier: 'test@example.com',
          reset_token: 'valid_token',
          new_password: '',
          confirm_password: 'Password123!'
        });
      
      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });

    test('rejects password mismatch', async () => {
      const res = await request(app)
        .post('/auth/reset-password')
        .send({
          identifier: 'test@example.com',
          reset_token: 'valid_token',
          new_password: 'Password123!',
          confirm_password: 'DifferentPassword123!'
        });
      
      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });

    test('rejects weak password', async () => {
      const res = await request(app)
        .post('/auth/reset-password')
        .send({
          identifier: 'test@example.com',
          reset_token: 'valid_token',
          new_password: '123',
          confirm_password: '123'
        });
      
      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe('User Management Validation', () => {
    test('rejects invalid user ID format', async () => {
      const res = await request(app)
        .put('/auth/users/invalid_id')
        .set('x-test-auth', '1')
        .set('x-test-role', 'admin')
        .send({
          role: 'employer'
        });
      
      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });

    test('rejects invalid role assignment', async () => {
      const res = await request(app)
        .put('/auth/users/507f1f77bcf86cd799439011')
        .set('x-test-auth', '1')
        .set('x-test-role', 'admin')
        .send({
          role: 'invalid_role'
        });
      
      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });

    test('rejects empty role', async () => {
      const res = await request(app)
        .put('/auth/users/507f1f77bcf86cd799439011')
        .set('x-test-auth', '1')
        .set('x-test-role', 'admin')
        .send({
          role: ''
        });
      
      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe('Edge Cases & Error Handling', () => {
    test('handles database connection errors gracefully', async () => {
      const User = require('../models/user');
      User.findOne.mockRejectedValue(new Error('Database connection failed'));
      
      const res = await request(app)
        .post('/auth/login')
        .send({
          identifier: 'testuser',
          password: 'Password123!'
        });
      
      expect(res.statusCode).toBe(500);
      expect(res.body.success).toBe(false);
    });

    test('handles bcrypt errors gracefully', async () => {
      bcrypt.hash.mockRejectedValue(new Error('Bcrypt error'));
      
      const res = await request(app)
        .post('/auth/register')
        .send({
          username: 'testuser',
          email: 'test@example.com',
          password: 'Password123!',
          name: 'Test User'
        });
      
      expect(res.statusCode).toBe(500);
      expect(res.body.success).toBe(false);
    });

    test('handles malformed JSON gracefully', async () => {
      const res = await request(app)
        .post('/auth/register')
        .set('Content-Type', 'application/json')
        .send('invalid json');
      
      expect(res.statusCode).toBe(400);
    });
  });
});
