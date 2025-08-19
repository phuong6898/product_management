const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
require('dotenv').config();

// Kết nối MongoDB
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/product_management', {
    useNewUrlParser: true,
    useUnifiedTopology: true
});

// Schema User (nếu chưa có)
const userSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['customer', 'employer', 'admin'], default: 'customer' },
    provider: { type: String, enum: ['local', 'google'], default: 'local' },
    googleId: String,
    name: String,
    isActive: { type: Boolean, default: true },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);

// Tạo tài khoản admin
async function createAdmin() {
    try {
        // Kiểm tra xem admin đã tồn tại chưa
        const existingAdmin = await User.findOne({ 
            $or: [
                { email: 'chatvn688@gmail.com' },
                { username: 'admin' }
            ]
        });

        if (existingAdmin) {
            console.log('❌ Tài khoản admin đã tồn tại!');
            console.log('Email:', existingAdmin.email);
            console.log('Username:', existingAdmin.username);
            console.log('Role:', existingAdmin.role);
            return;
        }

        // Hash mật khẩu
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash('0933982640Pp!', saltRounds);

        // Tạo user admin
        const adminUser = new User({
            username: 'admin',
            email: 'chatvn688@gmail.com',
            password: hashedPassword,
            role: 'admin',
            provider: 'local',
            name: 'Administrator',
            isActive: true
        });

        // Lưu vào database
        await adminUser.save();

        console.log('✅ Tạo tài khoản admin thành công!');
        console.log('Email:', adminUser.email);
        console.log('Username:', adminUser.username);
        console.log('Role:', adminUser.role);
        console.log('Password: 0933982640Pp!');

    } catch (error) {
        console.error('❌ Lỗi khi tạo admin:', error.message);
    } finally {
        mongoose.connection.close();
        console.log('🔌 Đã đóng kết nối MongoDB');
    }
}

// Chạy script
createAdmin();
