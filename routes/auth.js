const express = require('express');
const router = express.Router();
const passport = require('passport');
const authCtrl = require('../controllers/authController');
const { validateRegister, validateLogin } = require('../middlewares/validateMiddleware');
const User = require('../models/user');
const redis = require('../redis');
const { genOtp6, hashOtp, verifyOtp } = require('../utils/otp');
const { sendOtpMail } = require('../utils/mailer');
const bcrypt = require('bcrypt');

router.post('/register', validateRegister, authCtrl.register);
router.post('/login', validateLogin, authCtrl.login);
router.post('/logout', authCtrl.logout);
router.get('/profile', authCtrl.profile);

router.get('/google', passport.authenticate('google', { scope: ['profile','email'] }));
router.get('/google/callback', passport.authenticate('google', { failureRedirect: '/auth/fail' }), authCtrl.googleCallback);
router.get('/fail', (req, res) => res.status(401).json({ message: 'Login failed' }));

// Current session user (for client sync)
router.get('/me', (req, res) => {
  if (req.user) {
    const user = req.user;
    return res.json({
      success: true,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        name: user.name,
        role: user.role,
        permissions: user.permissions,
        provider: user.provider
      }
    });
  }
  return res.json({ success: true, user: null });
});

async function resolveEmail(identifierOrEmail) {
  if (!identifierOrEmail) return null;
  const maybeEmail = String(identifierOrEmail).trim();
  if (maybeEmail.includes('@')) return maybeEmail.toLowerCase();
  const u = await User.findOne({ username: maybeEmail });
  return u ? u.email : null;
}

// Forgot password: request OTP (always return 200)
router.post('/forgot-password', async (req, res) => {
  const { identifier, email } = req.body || {};
  try {
    const resolvedEmail = await resolveEmail(email || identifier);
    if (resolvedEmail) {
      const otp = genOtp6();
      const h = await hashOtp(otp);
      await redis.set(`fp:otp:${resolvedEmail}`, JSON.stringify({ h, attempts: 0 }), 'EX', Number(process.env.OTP_TTL || 300));
      try {
        // best-effort, do not expose failures
        const user = await User.findOne({ email: resolvedEmail });
        await sendOtpMail(resolvedEmail, otp, { name: user?.name });
      } catch {}
    }
    return res.json({ success: true, message: 'Nếu thông tin tồn tại, mã OTP đã được gửi.' });
  } catch (e) {
    return res.json({ success: true, message: 'Nếu thông tin tồn tại, mã OTP đã được gửi.' });
  }
});

// Verify OTP → issue reset token
router.post('/verify-otp', async (req, res) => {
  const { identifier, email, otp } = req.body || {};
  const resolvedEmail = await resolveEmail(email || identifier);
  if (!resolvedEmail) return res.status(400).json({ success:false, message:'OTP hết hạn/không hợp lệ' });
  const v = await redis.get(`fp:otp:${resolvedEmail}`);
  if (!v) return res.status(400).json({ success:false, message:'OTP hết hạn/không hợp lệ' });
  const data = JSON.parse(v);
  if (data.attempts >= 5) { await redis.del(`fp:otp:${resolvedEmail}`); return res.status(429).json({ success:false, message:'Thử lại sau' }); }
  const ok = await verifyOtp(otp, data.h);
  if (!ok) {
    data.attempts++;
    await redis.set(`fp:otp:${resolvedEmail}`, JSON.stringify(data), 'EX', Number(process.env.OTP_TTL || 300));
    return res.status(400).json({ success:false, message:'OTP sai' });
  }
  await redis.del(`fp:otp:${resolvedEmail}`);
  const resetToken = require('crypto').randomBytes(24).toString('hex');
  await redis.set(`fp:rt:${resolvedEmail}`, resetToken, 'EX', Number(process.env.RESET_TOKEN_TTL || 600));
  return res.json({ success:true, reset_token: resetToken });
});

// Reset password
router.post('/reset-password', async (req, res) => {
  const { identifier, email, reset_token, newPassword } = req.body || {};
  const resolvedEmail = await resolveEmail(email || identifier);
  const saved = resolvedEmail ? await redis.get(`fp:rt:${resolvedEmail}`) : null;
  if (!saved || saved !== reset_token) {
    return res.status(400).json({ success:false, message:'Reset token không hợp lệ/hết hạn' });
  }
  const user = await User.findOne({ email: resolvedEmail });
  if (!user) return res.status(400).json({ success:false, message:'Không hợp lệ' });
  user.password = await bcrypt.hash(newPassword, 10);
  await user.save();
  await redis.del(`fp:rt:${resolvedEmail}`);
  return res.json({ success:true, message:'Đổi mật khẩu thành công' });
});

router.post('/local/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    
    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng nhập username và password'
      });
    }
    
    // Tìm user theo username hoặc email
    const user = await User.findOne({
      $or: [
        { username: username },
        { email: username }
      ]
    });
    
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Username hoặc password không đúng'
      });
    }
    
    // Kiểm tra user có active không
    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Tài khoản đã bị vô hiệu hóa'
      });
    }
    
    // Kiểm tra password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Username hoặc password không đúng'
      });
    }
    
    // Đăng nhập thành công
    req.login(user, (err) => {
      if (err) {
        return res.status(500).json({
          success: false,
          message: 'Lỗi đăng nhập'
        });
      }
      
      // Cập nhật lastLogin
      user.lastLogin = new Date();
      user.save();
      
      res.json({
        success: true,
        message: 'Đăng nhập thành công',
        user: {
          id: user._id,
          username: user.username,
          email: user.email,
          name: user.name,
          role: user.role,
          permissions: user.permissions,
          provider: user.provider
        }
      });
    });
    
  } catch (error) {
    console.error('Lỗi đăng nhập local:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi server khi đăng nhập'
    });
  }
});

module.exports = router;
