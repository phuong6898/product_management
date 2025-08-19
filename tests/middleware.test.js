const request = require('supertest');

// Mock models
jest.mock('../models/product', () => ({
  find: jest.fn(),
  findById: jest.fn(),
  findOne: jest.fn(),
  create: jest.fn(),
  save: jest.fn()
}));

jest.mock('../models/user', () => ({
  findOne: jest.fn(),
  create: jest.fn(),
  findById: jest.fn()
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

describe('Middleware Validation Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Product Validation Middleware', () => {
    test('validates product name length', async () => {
      const res = await request(app)
        .post('/products')
        .set('x-test-auth', '1')
        .set('x-test-role', 'admin')
        .field('name', 'A')
        .field('category', 'quần áo')
        .field('originalPrice', '100000')
        .field('currentPrice', '100000')
        .field('description', 'Mô tả sản phẩm')
        .attach('image', Buffer.from('fake-image'), 'test.jpg');
      
      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain('Dữ liệu không hợp lệ');
    });

    test('validates product category enum', async () => {
      const res = await request(app)
        .post('/products')
        .set('x-test-auth', '1')
        .set('x-test-role', 'admin')
        .field('name', 'Sản phẩm test')
        .field('category', 'danh_mục_không_hợp_lệ')
        .field('originalPrice', '100000')
        .field('currentPrice', '100000')
        .field('description', 'Mô tả sản phẩm')
        .attach('image', Buffer.from('fake-image'), 'test.jpg');
      
      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });

    test('validates original price is positive number', async () => {
      const res = await request(app)
        .post('/products')
        .set('x-test-auth', '1')
        .set('x-test-role', 'admin')
        .field('name', 'Sản phẩm test')
        .field('category', 'quần áo')
        .field('originalPrice', '-100000')
        .field('currentPrice', '100000')
        .field('description', 'Mô tả sản phẩm')
        .attach('image', Buffer.from('fake-image'), 'test.jpg');
      
      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });

    test('validates discount percentage range', async () => {
      const res = await request(app)
        .post('/products')
        .set('x-test-auth', '1')
        .set('x-test-role', 'admin')
        .field('name', 'Sản phẩm test')
        .field('category', 'quần áo')
        .field('originalPrice', '100000')
        .field('currentPrice', '100000')
        .field('discountPercent', '150')
        .field('description', 'Mô tả sản phẩm')
        .attach('image', Buffer.from('fake-image'), 'test.jpg');
      
      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });

    test('validates current price is positive number', async () => {
      const res = await request(app)
        .post('/products')
        .set('x-test-auth', '1')
        .set('x-test-role', 'admin')
        .field('name', 'Sản phẩm test')
        .field('category', 'quần áo')
        .field('originalPrice', '100000')
        .field('currentPrice', '-50000')
        .field('description', 'Mô tả sản phẩm')
        .attach('image', Buffer.from('fake-image'), 'test.jpg');
      
      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });

    test('accepts valid product data', async () => {
      const Product = require('../models/product');
      Product.create.mockResolvedValue({ _id: 'p1', name: 'Sản phẩm test' });
      
      const res = await request(app)
        .post('/products')
        .set('x-test-auth', '1')
        .set('x-test-role', 'admin')
        .field('name', 'Sản phẩm test hợp lệ')
        .field('category', 'quần áo')
        .field('originalPrice', '100000')
        .field('currentPrice', '100000')
        .field('description', 'Mô tả sản phẩm hợp lệ')
        .attach('image', Buffer.from('fake-image'), 'test.jpg');
      
      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
    });
  });

  describe('User Validation Middleware', () => {
    test('validates username length', async () => {
      const res = await request(app)
        .post('/auth/register')
        .send({
          username: 'ab', // Too short
          email: 'test@example.com',
          password: 'Password123!',
          name: 'Test User'
        });
      
      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });

    test('validates email format', async () => {
      const res = await request(app)
        .post('/auth/register')
        .send({
          username: 'testuser',
          email: 'invalid-email-format',
          password: 'Password123!',
          name: 'Test User'
        });
      
      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });

    test('validates password length', async () => {
      const res = await request(app)
        .post('/auth/register')
        .send({
          username: 'testuser',
          email: 'test@example.com',
          password: '123', // Too short
          name: 'Test User'
        });
      
      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });

    test('validates name length', async () => {
      const res = await request(app)
        .post('/auth/register')
        .send({
          username: 'testuser',
          email: 'test@example.com',
          password: 'Password123!',
          name: 'a'.repeat(101) // Too long
        });
      
      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });

    test('accepts valid user data', async () => {
      const User = require('../models/user');
      User.create.mockResolvedValue({ _id: 'u1', username: 'testuser' });
      
      const res = await request(app)
        .post('/auth/register')
        .send({
          username: 'testuser',
          email: 'test@example.com',
          password: 'Password123!',
          name: 'Test User'
        });
      
      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
    });
  });

  describe('Error Handling Middleware', () => {
    test('handles validation errors gracefully', async () => {
      const res = await request(app)
        .post('/products')
        .set('x-test-auth', '1')
        .set('x-test-role', 'admin')
        .field('name', '')
        .field('category', '')
        .field('originalPrice', '')
        .field('currentPrice', '')
        .field('description', '')
        .attach('image', Buffer.from('fake-image'), 'test.jpg');
      
      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toBeDefined();
    });

    test('handles malformed request data', async () => {
      const res = await request(app)
        .post('/products')
        .set('x-test-auth', '1')
        .set('x-test-role', 'admin')
        .set('Content-Type', 'application/json')
        .send('invalid json data');
      
      expect(res.statusCode).toBe(400);
    });

    test('handles missing required fields', async () => {
      const res = await request(app)
        .post('/products')
        .set('x-test-auth', '1')
        .set('x-test-role', 'admin')
        .field('name', 'Sản phẩm test')
        // Missing other required fields
        .attach('image', Buffer.from('fake-image'), 'test.jpg');
      
      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe('Authentication Middleware', () => {
    test('requires authentication for protected routes', async () => {
      const res = await request(app)
        .post('/products')
        .field('name', 'Sản phẩm test')
        .field('category', 'quần áo')
        .field('originalPrice', '100000');
      
      expect(res.statusCode).toBe(401);
      expect(res.body.success).toBe(false);
    });

    test('requires admin role for admin routes', async () => {
      const res = await request(app)
        .post('/products')
        .set('x-test-auth', '1')
        .set('x-test-role', 'customer')
        .field('name', 'Sản phẩm test')
        .field('category', 'quần áo')
        .field('originalPrice', '100000');
      
      expect(res.statusCode).toBe(403);
      expect(res.body.success).toBe(false);
    });

    test('allows admin access to protected routes', async () => {
      const Product = require('../models/product');
      Product.create.mockResolvedValue({ _id: 'p1', name: 'Sản phẩm test' });
      
      const res = await request(app)
        .post('/products')
        .set('x-test-auth', '1')
        .set('x-test-role', 'admin')
        .field('name', 'Sản phẩm test')
        .field('category', 'quần áo')
        .field('originalPrice', '100000')
        .field('currentPrice', '100000')
        .field('description', 'Mô tả sản phẩm')
        .attach('image', Buffer.from('fake-image'), 'test.jpg');
      
      expect(res.statusCode).toBe(201);
    });
  });
});
