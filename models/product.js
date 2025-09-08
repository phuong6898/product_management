const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Tên sản phẩm là bắt buộc'],
        trim: true,
        maxlength: [100, 'Tên sản phẩm không được quá 100 ký tự']
    },
    description: {
        type: String,
        required: [true, 'Mô tả sản phẩm là bắt buộc'],
        trim: true
    },
    category: {
        type: String,
        required: [true, 'Danh mục sản phẩm là bắt buộc'],
        enum: {
            values: ['khuyến mãi', 'găng tay', 'quần áo', 'giày', 'phụ kiện'],
            message: 'Danh mục không hợp lệ'
        }
    },
    currentPrice: {
        type: Number,
        required: [true, 'Giá hiện tại là bắt buộc'],
        min: [0, 'Giá không được âm']
    },
    originalPrice: {
        type: Number,
        required: [true, 'Giá gốc là bắt buộc'],
        min: [0, 'Giá không được âm']
    },
    discount: {
        type: String,
        default: '0%'
    },
    discountPercent: {
        type: Number,
        default: 0,
        min: [0, 'Phần trăm giảm giá không được âm'],
        max: [100, 'Phần trăm giảm giá không được quá 100%']
    },
    promo: {
        type: String,
        default: ''
    },
    image: {
        type: String,
        required: [true, 'Hình ảnh sản phẩm là bắt buộc']
    },
    images: [{
        type: String
    }],
    colors: [{
        type: String
    }],
    sizes: [{
        type: String
    }],
    stock: {
        type: Number,
        default: 0,
        min: [0, 'Số lượng tồn kho không được âm']
    },
    isActive: {
        type: Boolean,
        default: true
    },
    isDeleted: {
        type: Boolean,
        default: false
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, {
    timestamps: true
});

// Middleware để cập nhật updatedAt
productSchema.pre('save', function(next) {
    this.updatedAt = Date.now();
    
    // Tự động tính toán currentPrice khi originalPrice hoặc discountPercent thay đổi
    if (this.originalPrice !== undefined && this.discountPercent !== undefined) {
        this.currentPrice = Math.round(this.originalPrice - (this.originalPrice * this.discountPercent / 100));
    }
    
    // Cập nhật trường discount string nếu discountPercent thay đổi
    if (this.discountPercent !== undefined) {
        this.discount = `${this.discountPercent}%`;
    }
    
    next();
});

// Static method để tìm sản phẩm theo category
productSchema.statics.findByCategory = function(category) {
    return this.find({ 
        category: category, 
        isActive: true, 
        isDeleted: false 
    }).sort({ createdAt: -1 });
};

// Static method để tìm tất cả sản phẩm active
productSchema.statics.findActive = function() {
    return this.find({ 
        isActive: true, 
        isDeleted: false 
    }).sort({ createdAt: -1 });
};

// Static method để tìm sản phẩm theo ID
productSchema.statics.findByIdActive = function(id) {
    return this.findOne({ 
        _id: id, 
        isActive: true, 
        isDeleted: false 
    });
};

module.exports = mongoose.model('Product', productSchema);