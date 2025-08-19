const express = require('express');
const router = express.Router();
const User = require('../models/user');
const { requireAdmin } = require('../middlewares/authMiddleware');

router.use(requireAdmin);

router.get('/users', async (req, res) => {
    try {
        const users = await User.find({}).select('-password').sort({ createdAt: -1 });
        
        res.json({
            success: true,
            data: users,
            total: users.length
        });
    } catch (error) {
        console.error('Lỗi lấy danh sách users:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi server khi lấy danh sách users'
        });
    }
});

router.get('/users/:id', async (req, res) => {
    try {
        const user = await User.findById(req.params.id).select('-password');
        
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy user'
            });
        }
        
        res.json({
            success: true,
            data: user
        });
    } catch (error) {
        console.error('Lỗi lấy thông tin user:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi server khi lấy thông tin user'
        });
    }
});

router.put('/users/:id/role', async (req, res) => {
    try {
        const { role } = req.body;
        
        if (!['customer', 'employer', 'admin'].includes(role)) {
            return res.status(400).json({
                success: false,
                message: 'Role không hợp lệ'
            });
        }
        
        const user = await User.findById(req.params.id);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy user'
            });
        }
        
        if (user._id.toString() === req.user._id.toString()) {
            return res.status(400).json({
                success: false,
                message: 'Không thể thay đổi role của chính mình'
            });
        }
        
        await user.updateRole(role);
        
        res.json({
            success: true,
            message: `Đã cập nhật role của user ${user.username} thành ${role}`,
            data: {
                id: user._id,
                username: user.username,
                email: user.email,
                role: user.role,
                permissions: user.permissions
            }
        });
    } catch (error) {
        console.error('Lỗi cập nhật role:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi server khi cập nhật role'
        });
    }
});

router.put('/users/:id/permissions', async (req, res) => {
    try {
        const { permissions } = req.body;
        
        const user = await User.findById(req.params.id);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy user'
            });
        }
        
        if (user._id.toString() === req.user._id.toString()) {
            return res.status(400).json({
                success: false,
                message: 'Không thể thay đổi quyền của chính mình'
            });
        }
        
        await user.updatePermissions(permissions);
        
        res.json({
            success: true,
            message: `Đã cập nhật quyền của user ${user.username}`,
            data: {
                id: user._id,
                username: user.username,
                email: user.email,
                role: user.role,
                permissions: user.permissions
            }
        });
    } catch (error) {
        console.error('Lỗi cập nhật quyền:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi server khi cập nhật quyền'
        });
    }
});

router.put('/users/:id/status', async (req, res) => {
    try {
        const { isActive } = req.body;
        
        if (typeof isActive !== 'boolean') {
            return res.status(400).json({
                success: false,
                message: 'Trạng thái không hợp lệ'
            });
        }
        
        const user = await User.findById(req.params.id);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy user'
            });
        }
        
        if (user._id.toString() === req.user._id.toString()) {
            return res.status(400).json({
                success: false,
                message: 'Không thể deactivate chính mình'
            });
        }
        
        user.isActive = isActive;
        await user.save();
        
        res.json({
            success: true,
            message: `Đã ${isActive ? 'kích hoạt' : 'vô hiệu hóa'} user ${user.username}`,
            data: {
                id: user._id,
                username: user.username,
                email: user.email,
                isActive: user.isActive
            }
        });
    } catch (error) {
        console.error('Lỗi cập nhật trạng thái:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi server khi cập nhật trạng thái'
        });
    }
});

router.delete('/users/:id', async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy user'
            });
        }
        
        if (['admin'].includes(user.role)) {
            return res.status(400).json({
                success: false,
                message: 'Không thể xóa admin'
            });
        }
        
        if (user._id.toString() === req.user._id.toString()) {
            return res.status(400).json({
                success: false,
                message: 'Không thể xóa chính mình'
            });
        }
        
        await User.findByIdAndDelete(req.params.id);
        
        res.json({
            success: true,
            message: `Đã xóa user ${user.username}`
        });
    } catch (error) {
        console.error('Lỗi xóa user:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi server khi xóa user'
        });
    }
});


module.exports = router;