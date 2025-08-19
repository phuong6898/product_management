// Kiểm tra trạng thái đăng nhập
function checkLoginStatus() {
    const user = JSON.parse(localStorage.getItem('user'));
    if (user) {
        // Nếu đã đăng nhập, chuyển hướng về trang chủ
        window.location.href = 'index.html';
    }
}

// Toast notification
function showToast(message, type = 'success') {
    // Xóa toast cũ nếu có
    const existingToast = document.querySelector('.toast');
    if (existingToast) {
        existingToast.remove();
    }

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);

    // Hiển thị toast
    setTimeout(() => toast.classList.add('show'), 100);

    // Tự động ẩn sau 3 giây
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Validation đơn giản hơn
function validateUsername(username) {
    return username.length >= 3;
}

function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function validatePassword(password) {
    // Chỉ yêu cầu: ít nhất 8 ký tự, 1 chữ hoa, 1 chữ thường
    return password.length >= 8 && /[A-Z]/.test(password) && /[a-z]/.test(password);
}

function validateConfirmPassword(password, confirmPassword) {
    return password === confirmPassword;
}

function validateFullName(fullName) {
    return fullName.trim().length > 0;
}

// Hiển thị/ẩn thông báo lỗi
function showError(fieldId, errorId, message) {
    document.getElementById(fieldId).classList.add('error');
    document.getElementById(errorId).textContent = message;
    document.getElementById(errorId).style.display = 'block';
}

function hideError(fieldId, errorId) {
    document.getElementById(fieldId).classList.remove('error');
    document.getElementById(errorId).style.display = 'none';
}

// Validation real-time khi người dùng nhập
function setupRealTimeValidation() {
    const usernameInput = document.getElementById('username');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const confirmPasswordInput = document.getElementById('confirmPassword');
    const fullNameInput = document.getElementById('fullName');

    // Username validation
    usernameInput.addEventListener('input', function() {
        if (this.value.length > 0) {
            if (validateUsername(this.value)) {
                hideError('username', 'usernameError');
            } else {
                showError('username', 'usernameError', 'Tên đăng nhập phải có ít nhất 3 ký tự');
            }
        } else {
            hideError('username', 'usernameError');
        }
    });

    // Email validation
    emailInput.addEventListener('input', function() {
        if (this.value.length > 0) {
            if (validateEmail(this.value)) {
                hideError('email', 'emailError');
            } else {
                showError('email', 'emailError', 'Email không hợp lệ');
            }
        } else {
            hideError('email', 'emailError');
        }
    });

    // Password validation
    passwordInput.addEventListener('input', function() {
        if (this.value.length > 0) {
            if (validatePassword(this.value)) {
                hideError('password', 'passwordError');
            } else {
                showError('password', 'passwordError', 'Mật khẩu phải có ít nhất 8 ký tự, 1 chữ hoa, 1 chữ thường');
            }
        } else {
            hideError('password', 'passwordError');
        }
    });

    // Confirm password validation
    confirmPasswordInput.addEventListener('input', function() {
        if (this.value.length > 0) {
            if (validateConfirmPassword(passwordInput.value, this.value)) {
                hideError('confirmPassword', 'confirmPasswordError');
            } else {
                showError('confirmPassword', 'confirmPasswordError', 'Mật khẩu không khớp');
            }
        } else {
            hideError('confirmPassword', 'confirmPasswordError');
        }
    });

    // Full name validation
    fullNameInput.addEventListener('input', function() {
        if (this.value.length > 0) {
            if (validateFullName(this.value)) {
                hideError('fullName', 'fullNameError');
            } else {
                showError('fullName', 'fullNameError', 'Họ và tên không được để trống');
            }
        } else {
            hideError('fullName', 'fullNameError');
        }
    });
}

// Xử lý form đăng ký
function setupFormSubmission() {
    document.getElementById('registerForm').addEventListener('submit', async function(e) {
        e.preventDefault();
        
        // Lấy dữ liệu form
        const formData = new FormData(this);
        const userData = {
            username: formData.get('username'),
            email: formData.get('email'),
            password: formData.get('password'),
            confirmPassword: formData.get('confirmPassword'),
            name: formData.get('fullName'), // Sử dụng 'name' để phù hợp với model user.js
            phone: formData.get('phone')
        };

        // Client-side validation cơ bản
        let isValid = true;

        if (!validateUsername(userData.username)) {
            showError('username', 'usernameError', 'Tên đăng nhập phải có ít nhất 3 ký tự');
            isValid = false;
        }

        if (!validateEmail(userData.email)) {
            showError('email', 'emailError', 'Email không hợp lệ');
            isValid = false;
        }

        if (!validatePassword(userData.password)) {
            showError('password', 'passwordError', 'Mật khẩu phải có ít nhất 8 ký tự, 1 chữ hoa, 1 chữ thường');
            isValid = false;
        }

        if (!validateConfirmPassword(userData.password, userData.confirmPassword)) {
            showError('confirmPassword', 'confirmPasswordError', 'Mật khẩu không khớp');
            isValid = false;
        }

        if (!validateFullName(userData.name)) {
            showError('fullName', 'fullNameError', 'Họ và tên không được để trống');
            isValid = false;
        }

        if (!isValid) {
            showToast('Vui lòng kiểm tra lại thông tin đã nhập', 'error');
            return;
        }

        // Disable nút đăng ký
        const registerBtn = document.getElementById('registerBtn');
        registerBtn.disabled = true;
        registerBtn.textContent = 'Đang đăng ký...';

        try {
            const response = await fetch('/auth/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    username: userData.username,
                    email: userData.email,
                    password: userData.password,
                    name: userData.name,
                    phone: userData.phone || ''
                })
            });

            const data = await response.json();

            if (response.ok) {
                // Đăng ký thành công
                showToast('Đăng ký thành công!', 'success');
                this.reset();
                
                // Hiển thị loading spinner và chuyển hướng sau 1.5 giây
                setTimeout(() => {
                    showToast('🔄 Đang chuyển hướng...', 'success');
                    setTimeout(() => {
                        window.location.href = 'login.html';
                    }, 1000);
                }, 1500);
            } else {
                // Đăng ký thất bại - xử lý validation errors từ server
                if (data.errors && Array.isArray(data.errors)) {
                    // Hiển thị từng lỗi validation
                    data.errors.forEach(error => {
                        const fieldId = error.field;
                        const errorId = fieldId + 'Error';
                        const errorElement = document.getElementById(errorId);
                        
                        if (errorElement) {
                            showError(fieldId, errorId, error.message);
                        }
                    });
                    showToast('Vui lòng kiểm tra lại thông tin đã nhập', 'error');
                } else {
                    // Lỗi chung
                    showToast(data.message || 'Có lỗi xảy ra. Vui lòng thử lại.', 'error');
                }
            }
        } catch (error) {
            console.error('Lỗi khi đăng ký:', error);
            showToast('Không thể kết nối đến máy chủ. Vui lòng thử lại.', 'error');
        } finally {
            // Enable lại nút đăng ký
            registerBtn.disabled = false;
            registerBtn.textContent = 'Đăng ký';
        }
    });
}

// Xử lý tìm kiếm
function setupSearchHandlers() {
    const searchButton = document.querySelector('.search-bar button');
    const searchInput = document.querySelector('.search-bar input');

    if (searchButton && searchInput) {
        searchButton.addEventListener('click', function() {
            const searchTerm = searchInput.value;
            if (searchTerm.trim()) {
                alert('Tìm kiếm: ' + searchTerm);
            }
        });

        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                const searchTerm = this.value;
                if (searchTerm.trim()) {
                    alert('Tìm kiếm: ' + searchTerm);
                }
            }
        });
    }
}

// Khởi tạo trang
function initPage() {
    checkLoginStatus();
    setupRealTimeValidation();
    setupFormSubmission();
    setupSearchHandlers();
}

// Chạy khi trang load xong
document.addEventListener('DOMContentLoaded', initPage);
