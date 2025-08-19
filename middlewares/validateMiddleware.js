const { body, validationResult } = require('express-validator');

exports.validateProduct = [
  body('name').isString().notEmpty().withMessage('name required'),
  body('price').isNumeric().custom(v => v >= 0).withMessage('price>=0'),
  body('quantity').optional().isInt({ min: 0 }).withMessage('quantity>=0'),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    next();
  }
];

exports.validateOrder = [
  body('items').isArray({ min: 1 }).withMessage('items array required'),
  body('items.*.product').isString().notEmpty(),
  body('items.*.quantity').isInt({ min: 1 }).withMessage('quantity>=1'),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    next();
  }
];

// Validation cho đăng ký user
exports.validateRegister = [
  body('username')
    .isLength({ min: 3 })
    .withMessage('Tên đăng nhập phải có ít nhất 3 ký tự')
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('Tên đăng nhập chỉ được chứa chữ cái, số và dấu gạch dưới'),
  
  body('email')
    .isEmail()
    .withMessage('Email không hợp lệ')
    .normalizeEmail(),
  
  body('password')
    .isLength({ min: 8 })
    .withMessage('Mật khẩu phải có ít nhất 8 ký tự')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])/)
    .withMessage('Mật khẩu phải có ít nhất 1 chữ hoa và 1 chữ thường'),
  
  body('name')
    .isLength({ min: 2 })
    .withMessage('Họ và tên phải có ít nhất 2 ký tự')
    .trim(),
  
  body('phone')
    .optional()
    .isMobilePhone('vi-VN')
    .withMessage('Số điện thoại không hợp lệ'),
  
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Dữ liệu không hợp lệ',
        errors: errors.array().map(err => ({
          field: err.path,
          message: err.msg
        }))
      });
    }
    next();
  }
];

// Validation cho đăng nhập
exports.validateLogin = [
  body('username')
    .notEmpty()
    .withMessage('Tên đăng nhập không được để trống'),
  
  body('password')
    .notEmpty()
    .withMessage('Mật khẩu không được để trống'),
  
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Dữ liệu không hợp lệ',
        errors: errors.array().map(err => ({
          field: err.path,
          message: err.msg
        }))
      });
    }
    next();
  }
];
