const User = require('../models/user');

// Middleware kiểm tra đăng nhập
const requireAuth = (req, res, next) => {
    if (req.isAuthenticated()) {
        return next();
    }
    res.status(401).json({ 
        success: false, 
        message: 'Vui lòng đăng nhập để truy cập' 
    });
};

// Middleware kiểm tra quyền admin
const requireAdmin = async (req, res, next) => {
    try {
        if (!req.isAuthenticated()) {
            return res.status(401).json({ 
                success: false, 
                message: 'Vui lòng đăng nhập để truy cập' 
            });
        }

        const user = await User.findById(req.user._id);
        if (!user) {
            return res.status(404).json({ 
                success: false, 
                message: 'Không tìm thấy user' 
            });
        }

        if (user.role !== 'admin') {
            return res.status(403).json({ 
                success: false, 
                message: 'Bạn không có quyền truy cập trang này' 
            });
        }

        req.user = user;
        next();
    } catch (error) {
        console.error('Lỗi kiểm tra quyền admin:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Lỗi server khi kiểm tra quyền' 
        });
    }
};

// Middleware kiểm tra quyền admin hoặc employer
const requireAdminOrEmployer = async (req, res, next) => {
    try {
        if (!req.isAuthenticated()) {
            return res.status(401).json({ 
                success: false, 
                message: 'Vui lòng đăng nhập để truy cập' 
            });
        }

        const user = await User.findById(req.user._id);
        if (!user) {
            return res.status(404).json({ 
                success: false, 
                message: 'Không tìm thấy user' 
            });
        }

        if (!['admin', 'employer'].includes(user.role)) {
            return res.status(403).json({ 
                success: false, 
                message: 'Bạn không có quyền truy cập trang này' 
            });
        }

        req.user = user;
        next();
    } catch (error) {
        console.error('Lỗi kiểm tra quyền admin/employer:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Lỗi server khi kiểm tra quyền' 
        });
    }
};

// Middleware kiểm tra quyền cụ thể
const requirePermission = (permission) => {
    return async (req, res, next) => {
        try {
            if (!req.isAuthenticated()) {
                return res.status(401).json({ 
                    success: false, 
                    message: 'Vui lòng đăng nhập để truy cập' 
                });
            }

            const user = await User.findById(req.user._id);
            if (!user) {
                return res.status(404).json({ 
                    success: false, 
                    message: 'Không tìm thấy user' 
                });
            }

            if (!user.hasPermission(permission)) {
                return res.status(403).json({ 
                    success: false, 
                    message: `Bạn không có quyền ${permission}` 
                });
            }

            req.user = user;
            next();
        } catch (error) {
            console.error(`Lỗi kiểm tra quyền ${permission}:`, error);
            res.status(500).json({ 
                success: false, 
                message: 'Lỗi server khi kiểm tra quyền' 
            });
        }
    };
};

// Middleware để lấy thông tin user hiện tại
const getCurrentUser = async (req, res, next) => {
    try {
        if (req.isAuthenticated()) {
            const user = await User.findById(req.user._id).select('-password');
            req.currentUser = user;
        }
        next();
    } catch (error) {
        console.error('Lỗi lấy thông tin user:', error);
        next();
    }
};

module.exports = {
    requireAuth,
    requireAdmin,
    requireAdminOrEmployer,
    requirePermission,
    getCurrentUser
};