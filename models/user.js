const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        minlength: 3,
        maxlength: 30
    },
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true,
        match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Email không hợp lệ']
    },
    password: {
        type: String,
        required: function() {
            return this.provider === 'local';
        },
        minlength: 6
    },
    role: {
        type: String,
        enum: ['customer', 'employer', 'admin'],
        default: 'customer'
    },
    provider: {
        type: String,
        enum: ['local', 'google'],
        default: 'local'
    },
    googleId: String,
    name: {
        type: String,
        required: true,
        trim: true,
        maxlength: 100
    },
    isActive: {
        type: Boolean,
        default: true
    },
    permissions: {
        manageUsers: { type: Boolean, default: false },
        manageProducts: { type: Boolean, default: false },
        manageOrders: { type: Boolean, default: false },
        viewAnalytics: { type: Boolean, default: false }
    },
    lastLogin: Date,
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

// Middleware để cập nhật updatedAt
userSchema.pre('save', function(next) {
    this.updatedAt = Date.now();
    next();
});

// Method để so sánh mật khẩu
userSchema.methods.comparePassword = async function(candidatePassword) {
    try {
        return await bcrypt.compare(candidatePassword, this.password);
    } catch (error) {
        throw new Error('Lỗi khi so sánh mật khẩu');
    }
};

// Method để kiểm tra quyền
userSchema.methods.hasPermission = function(permission) {
    if (this.role === 'admin') return true;
    return this.permissions[permission] || false;
};

// Method để kiểm tra role
userSchema.methods.hasRole = function(role) {
    if (this.role === 'admin') return true;
    return this.role === role;
};

// Method để cập nhật quyền
userSchema.methods.updatePermissions = function(newPermissions) {
    this.permissions = { ...this.permissions, ...newPermissions };
    return this.save();
};

// Method để cập nhật role
userSchema.methods.updateRole = function(newRole) {
    if (['customer', 'employer', 'admin'].includes(newRole)) {
        this.role = newRole;
        // Cập nhật quyền theo role
        if (newRole === 'employer') {
            this.permissions = {
                manageProducts: true,
                manageOrders: true,
                viewAnalytics: true,
                manageUsers: false
            };
        } else if (newRole === 'customer') {
            this.permissions = {
                manageProducts: false,
                manageOrders: false,
                viewAnalytics: false,
                manageUsers: false
            };
        }
        return this.save();
    }
    throw new Error('Role không hợp lệ');
};

// Static method để tìm user theo role
userSchema.statics.findByRole = function(role) {
    return this.find({ role: role });
};

// Static method để tìm admin users
userSchema.statics.findAdmins = function() {
    return this.find({ role: 'admin' });
};

// Static method để tìm employer users
userSchema.statics.findEmployers = function() {
    return this.find({ role: 'employer' });
};

// Virtual để hiển thị tên hiển thị
userSchema.virtual('displayName').get(function() {
    return this.name || this.username;
});

// Cấu hình để sử dụng virtuals
userSchema.set('toJSON', { virtuals: true });
userSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('User', userSchema);