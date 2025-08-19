const request = require('supertest');
const mongoose = require('mongoose');

// Mock models
jest.mock('../models/product', () => ({
  find: jest.fn().mockResolvedValue([]),
  findById: jest.fn(),
  findByIdAndUpdate: jest.fn(),
  findOne: jest.fn(),
  create: jest.fn(),
  save: jest.fn()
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

describe('Product Validation Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Product Creation Validation', () => {
    test('rejects empty product name', async () => {
      const res = await request(app)
        .post('/products')
        .set('x-test-auth', '1')
        .set('x-test-role', 'admin')
        .field('name', '')
        .field('category', 'quần áo')
        .field('originalPrice', '100000')
        .field('currentPrice', '100000')
        .field('description', 'Mô tả sản phẩm')
        .attach('image', Buffer.from('fake-image'), 'test.jpg');
      
      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain('Dữ liệu không hợp lệ');
    });

    test('rejects product name too short', async () => {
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
    });

    test('rejects invalid category', async () => {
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

    test('rejects negative original price', async () => {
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

    test('rejects invalid discount percentage', async () => {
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

    test('rejects missing required fields', async () => {
      const res = await request(app)
        .post('/products')
        .set('x-test-auth', '1')
        .set('x-test-role', 'admin')
        .field('name', 'Sản phẩm test')
        // Missing category, originalPrice, currentPrice, description
        .attach('image', Buffer.from('fake-image'), 'test.jpg');
      
      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });

    test('rejects non-numeric price values', async () => {
      const res = await request(app)
        .post('/products')
        .set('x-test-auth', '1')
        .set('x-test-role', 'admin')
        .field('name', 'Sản phẩm test')
        .field('category', 'quần áo')
        .field('originalPrice', 'không_phải_số')
        .field('currentPrice', '100000')
        .field('description', 'Mô tả sản phẩm')
        .attach('image', Buffer.from('fake-image'), 'test.jpg');
      
      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe('Product Update Validation', () => {
    test('rejects update with invalid product ID', async () => {
      const res = await request(app)
        .put('/products/invalid_id')
        .set('x-test-auth', '1')
        .set('x-test-role', 'admin')
        .send({
          name: 'Sản phẩm cập nhật',
          category: 'quần áo',
          originalPrice: 100000,
          currentPrice: 100000
        });
      
      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });

    test('rejects update with invalid data', async () => {
      const res = await request(app)
        .put('/products/507f1f77bcf86cd799439011')
        .set('x-test-auth', '1')
        .set('x-test-role', 'admin')
        .send({
          name: '',
          category: 'danh_mục_không_hợp_lệ',
          originalPrice: -100000,
          discountPercent: 150
        });
      
      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe('Product Retrieval Edge Cases', () => {
    test('handles database connection errors gracefully', async () => {
      const Product = require('../models/product');
      Product.find.mockRejectedValue(new Error('Database connection failed'));
      
      const res = await request(app).get('/products');
      
      expect(res.statusCode).toBe(500);
      expect(res.body.success).toBe(false);
    });

    test('returns empty array when no products exist', async () => {
      const Product = require('../models/product');
      Product.find.mockResolvedValue([]);
      
      const res = await request(app).get('/products');
      
      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.products).toEqual([]);
    });

    test('handles invalid product ID format', async () => {
      const res = await request(app).get('/products/invalid_id');
      
      expect(res.statusCode).toBe(500);
      expect(res.body.success).toBe(false);
    });
  });

  describe('Authentication & Authorization', () => {
    test('rejects unauthenticated requests', async () => {
      const res = await request(app)
        .post('/products')
        .field('name', 'Sản phẩm test')
        .field('category', 'quần áo')
        .field('originalPrice', '100000');
      
      expect(res.statusCode).toBe(401);
      expect(res.body.success).toBe(false);
    });

    test('rejects non-admin users', async () => {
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
  });
});
