# 🛒 Product Management Application

## 📖 Giới thiệu
Đây là một ứng dụng **quản lý sản phẩm** được xây dựng bằng **Node.js, Express, MongoDB**.  
Ứng dụng hỗ trợ các chức năng:
- Đăng ký / đăng nhập (local + Google OAuth2)
- Quản lý sản phẩm (CRUD) với phân quyền admin
- Upload ảnh sản phẩm với Cloudinary
- Xác thực và bảo mật với Session + Passport
- Quên mật khẩu qua email (OTP + Redis)
- Giao diện responsive với slider và modal
- Quản lý giỏ hàng (client-side)
- Phân loại sản phẩm theo danh mục

---

## 🚀 Công nghệ sử dụng
- **Backend**: Node.js, Express.js
- **Frontend**: HTML5, CSS3, JavaScript (Vanilla)
- **Database**: MongoDB (Mongoose)
- **Authentication**: Passport.js (Local + Google OAuth2)
- **Security**: Bcrypt, Helmet, express-session
- **Cache & OTP**: Redis (ioredis)
- **File Upload**: Multer + Cloudinary
- **Email Service**: Nodemailer
- **Testing**: Jest + Supertest
- **Dev tools**: Nodemon, Morgan, dotenv

---

## ✨ Features chính
- 🔐 **Authentication**: Local + Google OAuth2
- 👑 **Role-based Access**: Admin, Employer, Customer
- 🖼️ **Image Management**: Cloudinary integration
- 📧 **Email Service**: Nodemailer với template đẹp
- 🔒 **Security**: Helmet, CORS, Input validation
- 📱 **Responsive Design**: Mobile-first approach
- 🧪 **Testing**: Unit tests với Jest
- 🚀 **Performance**: Redis caching, Image optimization

---

## ⚙️ Cài đặt

### 1. Clone dự án
```bash
git clone https://github.com/<your-username>/product_management.git
cd product_management
```

### 2. Cài đặt dependencies
```bash
npm install
```

### 3. Tạo file `.env` và cấu hình
```env
# Database
MONGO_URI=mongodb://localhost:27017/product_management
SESSION_SECRET=your_session_secret

# Google OAuth2
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Redis
REDIS_URL=redis://localhost:6379

# Email (SMTP)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
MAIL_FROM=your_email@gmail.com

# App Configuration
PORT=3000
NODE_ENV=development
BRAND_NAME=YOUSSPORT
BRAND_URL=http://localhost:3000
```

### 4. Khởi động MongoDB và Redis
```bash
# MongoDB (nếu dùng Docker)
docker run -d -p 27017:27017 mongo:latest

# Redis (nếu dùng Docker)
docker run -d -p 6379:6379 redis:alpine
```

### 5. Chạy ứng dụng
```bash
# Development
npm run dev

# Production
npm start
```

### 6. Truy cập ứng dụng
- **Frontend**: http://localhost:3000
- **API**: http://localhost:3000

---

## 🗄️ Cấu trúc Database

### User Model
```javascript
{
  username: String,        // Tên đăng nhập
  email: String,           // Email
  password: String,        // Mật khẩu (hashed)
  name: String,            // Tên hiển thị
  role: String,            // customer/employer/admin
  provider: String,        // local/google
  permissions: Object,     // Quyền chi tiết
  isActive: Boolean,       // Trạng thái hoạt động
  lastLogin: Date          // Lần đăng nhập cuối
}
```

### Product Model
```javascript
{
  name: String,            // Tên sản phẩm
  description: String,     // Mô tả
  category: String,        // Danh mục
  originalPrice: Number,   // Giá gốc
  currentPrice: Number,    // Giá hiện tại
  discount: String,        // % Giảm giá
  discountPercent: Number, // Số % giảm
  promo: String,           // Khuyến mãi
  image: String,           // URL ảnh chính
  images: [String],        // Danh sách ảnh
  stock: Number,           // Số lượng tồn kho
  isActive: Boolean,       // Trạng thái hoạt động
  isDeleted: Boolean,      // Soft delete
  createdBy: ObjectId      // Người tạo
}
```

---

## 🔌 API Endpoints

### Authentication
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| `POST` | `/auth/register` | Đăng ký tài khoản | ❌ |
| `POST` | `/auth/login` | Đăng nhập | ❌ |
| `POST` | `/auth/logout` | Đăng xuất | ✅ |
| `POST` | `/auth/forgot-password` | Quên mật khẩu | ❌ |
| `POST` | `/auth/verify-otp` | Xác thực OTP | ❌ |
| `POST` | `/auth/reset-password` | Đặt lại mật khẩu | ❌ |
| `GET` | `/auth/me` | Lấy thông tin user hiện tại | ✅ |

### Products
| Method | Endpoint | Description | Auth Required | Role Required |
|--------|----------|-------------|---------------|---------------|
| `GET` | `/products` | Lấy danh sách sản phẩm | ❌ | ❌ |
| `GET` | `/products/:id` | Lấy chi tiết sản phẩm | ❌ | ❌ |
| `POST` | `/products` | Tạo sản phẩm mới | ✅ | Admin |
| `PUT` | `/products/:id` | Cập nhật sản phẩm | ✅ | Admin |
| `DELETE` | `/products/:id` | Xóa sản phẩm (soft delete) | ✅ | Admin |

### Admin
| Method | Endpoint | Description | Auth Required | Role Required |
|--------|----------|-------------|---------------|---------------|
| `GET` | `/admin/users` | Lấy danh sách users | ✅ | Admin |
| `PUT` | `/admin/users/:id` | Cập nhật role user | ✅ | Admin |

---

## 🔐 Authentication & Authorization

### Local Authentication
- Sử dụng username/email + password
- Password được hash bằng bcrypt
- Session-based authentication

### Google OAuth2
- Đăng nhập bằng Google account
- Tự động tạo tài khoản nếu chưa có
- Role mặc định: `customer`

### Role-based Access Control
- **Customer**: Xem sản phẩm, quản lý giỏ hàng
- **Employer**: Quản lý sản phẩm, đơn hàng
- **Admin**: Toàn quyền quản lý hệ thống

---

## 📧 Email Service

### Quên mật khẩu
1. User nhập username/email
2. Hệ thống tạo OTP 6 số
3. Lưu OTP vào Redis (TTL: 5 phút)
4. Gửi email với template đẹp
5. User nhập OTP để xác thực
6. Đặt lại mật khẩu mới

### Template Email
- Thiết kế responsive
- Theme thể thao
- Branding tùy chỉnh
- Fallback Ethereal Mail cho development

---

## 🧪 Testing

### Chạy tests
```bash
# Chạy tất cả tests
npm test

# Chạy tests với coverage
npm test -- --coverage

# Chạy tests cụ thể
npm test -- tests/products.test.js
npm test -- tests/auth.test.js
npm test -- tests/middleware.test.js
```

### Test Coverage
- **Products**: Validation, CRUD operations, error handling
- **Authentication**: Registration, login, password reset
- **Middleware**: Input validation, authentication, authorization
- **Edge Cases**: Database errors, malformed data, invalid inputs

---

## 🚀 Deployment

### Production Checklist
- [ ] Set `NODE_ENV=production`
- [ ] Configure production MongoDB URI
- [ ] Set strong `SESSION_SECRET`
- [ ] Configure production SMTP
- [ ] Set up Redis production instance
- [ ] Configure Cloudinary production account
- [ ] Set up proper CORS origins
- [ ] Enable Helmet security headers

### Environment Variables
```bash
# Production
NODE_ENV=production
PORT=3000
MONGO_URI=mongodb://production-db:27017/product_management
REDIS_URL=redis://production-redis:6379
```

---

## 📁 Cấu trúc Project
product_management/
├── config/                 # Cấu hình (Passport, Database)
├── controllers/            # Logic xử lý business
├── middlewares/            # Middleware (Auth, Validation)
├── models/                 # Mongoose schemas
├── public/                 # Static files (HTML, CSS, JS)
│   ├── css/               # Stylesheets
│   ├── js/                # Client-side JavaScript
│   └── images/            # Static images
├── routes/                 # API routes
├── scripts/                # Database seeding
├── tests/                  # Test files
├── utils/                  # Utility functions
├── .env                    # Environment variables
├── .gitignore             # Git ignore file
├── app.js                  # Main application file
├── package.json            # Dependencies & scripts
└── README.md               # Project documentation

---

## 🙏 Acknowledgments

- Express.js team cho framework tuyệt vời
- MongoDB team cho database
- Passport.js team cho authentication
- Cloudinary team cho image service
- Redis team cho caching solution
# product_management
# product_management
