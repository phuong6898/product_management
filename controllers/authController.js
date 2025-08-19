const User = require('../models/user');
const passport = require('passport');

exports.register = async (req, res, next) => {
  try {
    const { username, password, name, email, phone } = req.body;
    
    // Kiểm tra username trùng lặp
    const existingUsername = await User.findOne({ username });
    if (existingUsername) {
      return res.status(400).json({ 
        message: 'Tên đăng nhập đã tồn tại, vui lòng chọn tên khác' 
      });
    }

    // Kiểm tra email trùng lặp
    const existingEmail = await User.findOne({ email });
    if (existingEmail) {
      return res.status(400).json({ 
        message: 'Email đã được sử dụng, vui lòng sử dụng email khác' 
      });
    }

    // Tạo user mới
    const user = await User.create({ 
      username, 
      password, 
      name, 
      email, 
      phone: phone || '',
      provider: 'local', 
      role: 'customer' 
    });

    // Ẩn password trước khi trả về
    user.password = undefined;
    
    res.status(201).json({
      message: 'Đăng ký thành công',
      user
    });
  } catch (err) { 
    console.error('Lỗi đăng ký:', err);
    next(err); 
  }
};

exports.login = (req, res, next) => {
  passport.authenticate('local', (err, user, info) => {
    if (err) return next(err);
    if (!user) return res.status(400).json({ message: info && info.message ? info.message : 'Login failed' });
    req.logIn(user, (err) => {
      if (err) return next(err);
      user.password = undefined;
      res.json({ message: 'Login success', user });
    });
  })(req, res, next);
};

exports.logout = (req, res) => {
  req.logout(() => {});
  res.json({ message: 'Logged out' });
};

exports.profile = (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ message: 'Not authenticated' });
    const u = req.user.toObject();
    delete u.password;
    res.json(u);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.googleCallback = (req, res) => {
  try {
    if (!req.user) {
      return res.status(400).json({ 
        success: false,
        message: 'Google authentication failed' 
      });
    }
    
    // Ẩn password trước khi trả về
    const userData = req.user.toObject();
    delete userData.password;
    
    // Redirect về frontend với thông tin user
    const userInfo = encodeURIComponent(JSON.stringify({
      success: true,
      user: userData
    }));
    
    // Redirect về trang chủ với thông tin user
    res.redirect(`/index.html?googleAuth=${userInfo}`);
  } catch (err) {
    console.error('Google callback error:', err);
    res.status(500).json({ 
      success: false,
      message: 'Server error during Google authentication' 
    });
  }
};