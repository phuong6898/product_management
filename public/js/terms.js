// Kiểm tra trạng thái đăng nhập và cập nhật header
function checkLoginStatus() {
    const user = JSON.parse(localStorage.getItem('user'));
    const topNavRight = document.querySelector('.top-nav-right');
    
    if (user) {
        // Nếu đã đăng nhập, hiển thị "Xin chào + username/email"
        let displayName = user.username || user.name;
        
        // Nếu có email và có @, bỏ phần từ @ trở về sau
        if (user.email && user.email.includes('@')) {
            displayName = user.email.split('@')[0];
        }
        
        topNavRight.innerHTML = `
            <span class="user-greeting">Xin chào, ${displayName}</span>
            <a href="#" class="logout-link">🚪 Đăng xuất</a>
        `;
        
        // Thêm event listener cho nút đăng xuất
        const logoutLink = topNavRight.querySelector('.logout-link');
        if (logoutLink) {
            logoutLink.addEventListener('click', logout);
        }
    } else {
        // Nếu chưa đăng nhập, hiển thị nút đăng nhập/đăng ký
        topNavRight.innerHTML = `
            <a href="login.html">🔐 Đăng nhập</a>
            <a href="register.html">📝 Đăng ký</a>
        `;
    }
}

// Xử lý đăng xuất
async function logout() {
    try {
        // Gọi API logout
        const response = await fetch('/auth/logout', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        if (response.ok) {
            // Xóa thông tin user khỏi localStorage
            localStorage.removeItem('user');
            
            // Hiển thị thông báo
            showToast('Đã đăng xuất thành công!', 'success');
            
            // Cập nhật lại header
            setTimeout(() => {
                checkLoginStatus();
            }, 1000);
        } else {
            // Nếu logout thất bại, vẫn xóa localStorage và cập nhật UI
            localStorage.removeItem('user');
            showToast('Đã đăng xuất!', 'success');
            checkLoginStatus();
        }
    } catch (error) {
        console.error('Lỗi khi đăng xuất:', error);
        // Nếu có lỗi network, vẫn xóa localStorage và cập nhật UI
        localStorage.removeItem('user');
        showToast('Đã đăng xuất!', 'success');
        checkLoginStatus();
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

// Xử lý form đăng ký newsletter
function setupNewsletterForm() {
    const newsletterForm = document.querySelector('.newsletter-form');
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const email = this.querySelector('input[type="email"]').value;
            showToast('Cảm ơn bạn đã đăng ký nhận ưu đãi!', 'success');
            this.reset();
        });
    }
}

// Xử lý các icon liên hệ
function setupContactIcons() {
    document.querySelectorAll('.contact-icon').forEach(icon => {
        icon.addEventListener('click', function() {
            const title = this.getAttribute('title');
            if (title.includes('Gọi điện')) {
                showToast('Gọi điện đến: 1900-xxxx', 'success');
            } else if (title.includes('Chat')) {
                showToast('Mở chat Messenger', 'success');
            } else if (title.includes('Email')) {
                showToast('Gửi email đến: support@productmanagement.com', 'success');
            }
        });
    });
}

// Khởi tạo trang
function initPage() {
    checkLoginStatus();
    setupNewsletterForm();
    setupContactIcons();
}

// Chạy khi trang load xong
document.addEventListener('DOMContentLoaded', initPage);
