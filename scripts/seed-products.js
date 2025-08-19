const mongoose = require('mongoose');
require('dotenv').config();

// Kết nối MongoDB
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/product_management', {
    useNewUrlParser: true,
    useUnifiedTopology: true
});

// Schema Product
const productSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        required: true
    },
    category: {
        type: String,
        required: true,
        enum: ['khuyến mãi', 'găng tay', 'quần áo', 'giày', 'phụ kiện']
    },
    currentPrice: {
        type: Number,
        required: true,
        min: 0
    },
    originalPrice: {
        type: Number,
        required: true,
        min: 0
    },
    discount: {
        type: String,
        default: '0%'
    },
    promo: {
        type: String,
        default: ''
    },
    image: {
        type: String,
        required: true
    },
    images: [{
        type: String
    }],
    colors: [{
        name: String,
        code: String
    }],
    sizes: [{
        name: String,
        available: Boolean
    }],
    stock: {
        type: Number,
        default: 0,
        min: 0
    },
    isActive: {
        type: Boolean,
        default: true
    },
    isDeleted: {
        type: Boolean,
        default: false
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

const Product = mongoose.model('Product', productSchema);

// Dữ liệu sản phẩm mẫu
const sampleProducts = [
    // Sản phẩm khuyến mãi
    {
        name: "Giày Kamito Velocidad Play TF Fire Back",
        description: "Giày đá bóng sân cỏ nhân tạo cao cấp",
        category: "khuyến mãi",
        currentPrice: 474000,
        originalPrice: 499000,
        discount: "-5%",
        promo: "Miễn phí vận chuyển",
        image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=300&h=250&fit=crop&crop=center",
        stock: 50,
        colors: [
            { name: "Đỏ", code: "#dc3545" },
            { name: "Xanh", code: "#007bff" }
        ],
        sizes: [
            { name: "39", available: true },
            { name: "40", available: true },
            { name: "41", available: true },
            { name: "42", available: true }
        ]
    },
    {
        name: "Áo đấu Manchester United 2024",
        description: "Áo đấu chính thức mùa giải 2024/25",
        category: "khuyến mãi",
        currentPrice: 890000,
        originalPrice: 1200000,
        discount: "-26%",
        promo: "Tặng kèm quần short",
        image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=300&h=250&fit=crop&crop=center",
        stock: 30,
        colors: [
            { name: "Đỏ", code: "#dc3545" },
            { name: "Trắng", code: "#ffffff" }
        ],
        sizes: [
            { name: "S", available: true },
            { name: "M", available: true },
            { name: "L", available: true },
            { name: "XL", available: true }
        ]
    },
    {
        name: "Găng tay thủ môn Adidas Predator",
        description: "Găng tay thủ môn chuyên nghiệp",
        category: "khuyến mãi",
        currentPrice: 650000,
        originalPrice: 850000,
        discount: "-24%",
        promo: "Bảo hành 1 năm",
        image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=300&h=250&fit=crop&crop=center",
        stock: 25,
        colors: [
            { name: "Đen", code: "#000000" },
            { name: "Xanh", code: "#007bff" }
        ],
        sizes: [
            { name: "8", available: true },
            { name: "9", available: true },
            { name: "10", available: true }
        ]
    },
    {
        name: "Bóng đá Nike Premier League",
        description: "Bóng đá chính thức Premier League",
        category: "khuyến mãi",
        currentPrice: 450000,
        originalPrice: 600000,
        discount: "-25%",
        promo: "Tặng kèm túi đựng",
        image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=300&h=250&fit=crop&crop=center",
        stock: 40,
        colors: [
            { name: "Trắng", code: "#ffffff" }
        ],
        sizes: [
            { name: "Size 5", available: true }
        ]
    },

    // Găng tay thủ môn
    {
        name: "Găng tay thủ môn Nike Vapor Grip3",
        description: "Găng tay thủ môn cao cấp với công nghệ Vapor Grip",
        category: "găng tay",
        currentPrice: 750000,
        originalPrice: 950000,
        discount: "-21%",
        promo: "Miễn phí vận chuyển",
        image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=300&h=250&fit=crop&crop=center",
        stock: 35,
        colors: [
            { name: "Đen", code: "#000000" },
            { name: "Xanh", code: "#007bff" }
        ],
        sizes: [
            { name: "8", available: true },
            { name: "9", available: true },
            { name: "10", available: true }
        ]
    },
    {
        name: "Găng tay thủ môn Puma Future Grip",
        description: "Găng tay thủ môn với thiết kế hiện đại",
        category: "găng tay",
        currentPrice: 680000,
        originalPrice: 880000,
        discount: "-23%",
        promo: "Tặng kèm túi đựng",
        image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=300&h=250&fit=crop&crop=center",
        stock: 28,
        colors: [
            { name: "Đỏ", code: "#dc3545" },
            { name: "Đen", code: "#000000" }
        ],
        sizes: [
            { name: "8", available: true },
            { name: "9", available: true },
            { name: "10", available: true }
        ]
    },
    {
        name: "Găng tay thủ môn Under Armour Magnetico",
        description: "Găng tay thủ môn với công nghệ Magnetico",
        category: "găng tay",
        currentPrice: 820000,
        originalPrice: 1100000,
        discount: "-25%",
        promo: "Bảo hành 2 năm",
        image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=300&h=250&fit=crop&crop=center",
        stock: 22,
        colors: [
            { name: "Xanh", code: "#007bff" },
            { name: "Đen", code: "#000000" }
        ],
        sizes: [
            { name: "8", available: true },
            { name: "9", available: true },
            { name: "10", available: true }
        ]
    },
    {
        name: "Găng tay thủ môn Uhlsport Eliminator",
        description: "Găng tay thủ môn chuyên nghiệp Uhlsport",
        category: "găng tay",
        currentPrice: 950000,
        originalPrice: 1200000,
        discount: "-21%",
        promo: "Miễn phí vận chuyển",
        image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=300&h=250&fit=crop&crop=center",
        stock: 18,
        colors: [
            { name: "Đen", code: "#000000" },
            { name: "Xanh", code: "#007bff" }
        ],
        sizes: [
            { name: "8", available: true },
            { name: "9", available: true },
            { name: "10", available: true }
        ]
    },

    // Áo quần bóng đá
    {
        name: "Áo đấu Real Madrid 2024",
        description: "Áo đấu chính thức Real Madrid mùa giải 2024/25",
        category: "quần áo",
        currentPrice: 950000,
        originalPrice: 1300000,
        discount: "-27%",
        promo: "Tặng kèm quần short",
        image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=300&h=250&fit=crop&crop=center",
        stock: 45,
        colors: [
            { name: "Trắng", code: "#ffffff" },
            { name: "Đen", code: "#000000" }
        ],
        sizes: [
            { name: "S", available: true },
            { name: "M", available: true },
            { name: "L", available: true },
            { name: "XL", available: true }
        ]
    },
    {
        name: "Áo đấu Barcelona 2024",
        description: "Áo đấu chính thức Barcelona mùa giải 2024/25",
        category: "quần áo",
        currentPrice: 920000,
        originalPrice: 1250000,
        discount: "-26%",
        promo: "Miễn phí vận chuyển",
        image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=300&h=250&fit=crop&crop=center",
        stock: 38,
        colors: [
            { name: "Xanh", code: "#007bff" },
            { name: "Đỏ", code: "#dc3545" }
        ],
        sizes: [
            { name: "S", available: true },
            { name: "M", available: true },
            { name: "L", available: true },
            { name: "XL", available: true }
        ]
    },
    {
        name: "Quần short bóng đá Nike Dri-FIT",
        description: "Quần short bóng đá với công nghệ Dri-FIT",
        category: "quần áo",
        currentPrice: 350000,
        originalPrice: 450000,
        discount: "-22%",
        promo: "Tặng kèm thắt lưng",
        image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=300&h=250&fit=crop&crop=center",
        stock: 60,
        colors: [
            { name: "Đen", code: "#000000" },
            { name: "Xanh", code: "#007bff" }
        ],
        sizes: [
            { name: "S", available: true },
            { name: "M", available: true },
            { name: "L", available: true },
            { name: "XL", available: true }
        ]
    },
    {
        name: "Áo khoác bóng đá Adidas Tiro",
        description: "Áo khoác bóng đá chuyên nghiệp Adidas",
        category: "quần áo",
        currentPrice: 680000,
        originalPrice: 850000,
        discount: "-20%",
        promo: "Bảo hành 1 năm",
        image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=300&h=250&fit=crop&crop=center",
        stock: 32,
        colors: [
            { name: "Đen", code: "#000000" },
            { name: "Xanh", code: "#007bff" }
        ],
        sizes: [
            { name: "S", available: true },
            { name: "M", available: true },
            { name: "L", available: true },
            { name: "XL", available: true }
        ]
    },

    // Giày bóng đá
    {
        name: "Giày đá bóng Nike Mercurial Vapor 15",
        description: "Giày đá bóng tốc độ cao cấp",
        category: "giày",
        currentPrice: 2800000,
        originalPrice: 3500000,
        discount: "-20%",
        promo: "Tặng kèm vớ bóng đá",
        image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=300&h=250&fit=crop&crop=center",
        stock: 25,
        colors: [
            { name: "Xanh", code: "#007bff" },
            { name: "Đỏ", code: "#dc3545" }
        ],
        sizes: [
            { name: "39", available: true },
            { name: "40", available: true },
            { name: "41", available: true },
            { name: "42", available: true },
            { name: "43", available: true }
        ]
    },
    {
        name: "Giày đá bóng Adidas Predator Edge",
        description: "Giày đá bóng kiểm soát bóng tốt",
        category: "giày",
        currentPrice: 3200000,
        originalPrice: 4000000,
        discount: "-20%",
        promo: "Miễn phí vận chuyển",
        image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=300&h=250&fit=crop&crop=center",
        stock: 20,
        colors: [
            { name: "Đen", code: "#000000" },
            { name: "Xanh", code: "#007bff" }
        ],
        sizes: [
            { name: "39", available: true },
            { name: "40", available: true },
            { name: "41", available: true },
            { name: "42", available: true },
            { name: "43", available: true }
        ]
    },
    {
        name: "Giày đá bóng Puma Future Ultimate",
        description: "Giày đá bóng với thiết kế hiện đại",
        category: "giày",
        currentPrice: 2500000,
        originalPrice: 3200000,
        discount: "-22%",
        promo: "Tặng kèm túi đựng",
        image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=300&h=250&fit=crop&crop=center",
        stock: 30,
        colors: [
            { name: "Trắng", code: "#ffffff" },
            { name: "Đen", code: "#000000" }
        ],
        sizes: [
            { name: "39", available: true },
            { name: "40", available: true },
            { name: "41", available: true },
            { name: "42", available: true },
            { name: "43", available: true }
        ]
    },
    {
        name: "Giày đá bóng Under Armour Magnetico Pro",
        description: "Giày đá bóng với công nghệ Magnetico",
        category: "giày",
        currentPrice: 2900000,
        originalPrice: 3800000,
        discount: "-24%",
        promo: "Bảo hành 2 năm",
        image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=300&h=250&fit=crop&crop=center",
        stock: 18,
        colors: [
            { name: "Xanh", code: "#007bff" },
            { name: "Đỏ", code: "#dc3545" }
        ],
        sizes: [
            { name: "39", available: true },
            { name: "40", available: true },
            { name: "41", available: true },
            { name: "42", available: true },
            { name: "43", available: true }
        ]
    },

    // Phụ kiện bóng đá
    {
        name: "Vớ bóng đá Nike Elite",
        description: "Vớ bóng đá cao cấp với công nghệ Dri-FIT",
        category: "phụ kiện",
        currentPrice: 180000,
        originalPrice: 250000,
        discount: "-28%",
        promo: "Mua 2 tặng 1",
        image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=300&h=250&fit=crop&crop=center",
        stock: 100,
        colors: [
            { name: "Trắng", code: "#ffffff" },
            { name: "Đen", code: "#000000" },
            { name: "Xanh", code: "#007bff" }
        ],
        sizes: [
            { name: "S", available: true },
            { name: "M", available: true },
            { name: "L", available: true }
        ]
    },
    {
        name: "Băng quấn bóng đá Mueller",
        description: "Băng quấn bóng đá chuyên nghiệp",
        category: "phụ kiện",
        currentPrice: 120000,
        originalPrice: 180000,
        discount: "-33%",
        promo: "Tặng kèm keo dán",
        image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=300&h=250&fit=crop&crop=center",
        stock: 80,
        colors: [
            { name: "Trắng", code: "#ffffff" },
            { name: "Đen", code: "#000000" }
        ],
        sizes: [
            { name: "M", available: true },
            { name: "L", available: true }
        ]
    },
    {
        name: "Túi đựng bóng đá Adidas",
        description: "Túi đựng bóng đá chuyên nghiệp",
        category: "phụ kiện",
        currentPrice: 450000,
        originalPrice: 600000,
        discount: "-25%",
        promo: "Miễn phí vận chuyển",
        image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=300&h=250&fit=crop&crop=center",
        stock: 40,
        colors: [
            { name: "Đen", code: "#000000" },
            { name: "Xanh", code: "#007bff" }
        ],
        sizes: [
            { name: "M", available: true },
            { name: "L", available: true }
        ]
    },
    {
        name: "Bảo vệ ống chân Nike Mercurial",
        description: "Bảo vệ ống chân bóng đá cao cấp",
        category: "phụ kiện",
        currentPrice: 280000,
        originalPrice: 380000,
        discount: "-26%",
        promo: "Bảo hành 1 năm",
        image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=300&h=250&fit=crop&crop=center",
        stock: 55,
        colors: [
            { name: "Đen", code: "#000000" },
            { name: "Xanh", code: "#007bff" }
        ],
        sizes: [
            { name: "S", available: true },
            { name: "M", available: true },
            { name: "L", available: true }
        ]
    }
];

// Hàm tạo sản phẩm
async function seedProducts() {
    try {
        // Xóa tất cả sản phẩm cũ
        await Product.deleteMany({});
        console.log('🗑️ Đã xóa tất cả sản phẩm cũ');

        // Tạo sản phẩm mới
        const products = await Product.insertMany(sampleProducts);
        console.log(`✅ Đã tạo thành công ${products.length} sản phẩm mẫu`);

        // Hiển thị thống kê theo category
        const categoryStats = {};
        products.forEach(product => {
            if (!categoryStats[product.category]) {
                categoryStats[product.category] = 0;
            }
            categoryStats[product.category]++;
        });

        console.log('\n📊 Thống kê sản phẩm theo danh mục:');
        Object.entries(categoryStats).forEach(([category, count]) => {
            console.log(`   ${category}: ${count} sản phẩm`);
        });

    } catch (error) {
        console.error('❌ Lỗi khi tạo sản phẩm:', error.message);
    } finally {
        mongoose.connection.close();
        console.log('\n🔌 Đã đóng kết nối MongoDB');
    }
}

// Chạy script
seedProducts();
