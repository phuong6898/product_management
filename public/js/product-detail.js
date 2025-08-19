// Kiểm tra trạng thái đăng nhập và cập nhật header
function checkLoginStatus() {
    const user = JSON.parse(localStorage.getItem('user'));
    const topNavRight = document.querySelector('.top-nav-right');
    
    if (user) {
        let displayName = user.username || user.name;
        if (user.email && user.email.includes('@')) {
            displayName = user.email.split('@')[0];
        }
        topNavRight.innerHTML = `
            <span class="user-greeting">Xin chào, ${displayName}</span>
            <a href="#" class="logout-link">🚪 Đăng xuất</a>
        `;
        const logoutLink = topNavRight.querySelector('.logout-link');
        if (logoutLink) {
            logoutLink.addEventListener('click', logout);
        }
    } else {
        topNavRight.innerHTML = `
            <a href="login.html">🔐 Đăng nhập</a>
            <a href="register.html">📝 Đăng ký</a>
        `;
    }
}

// Xử lý đăng xuất
async function logout() {
    try {
        const response = await fetch('/auth/logout', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        });
        if (response.ok) {
            localStorage.removeItem('user');
            showToast('Đã đăng xuất thành công!', 'success');
            setTimeout(() => { checkLoginStatus(); }, 1000);
        } else {
            localStorage.removeItem('user');
            showToast('Đã đăng xuất!', 'success');
            checkLoginStatus();
        }
    } catch (error) {
        console.error('Lỗi khi đăng xuất:', error);
        localStorage.removeItem('user');
        showToast('Đã đăng xuất!', 'success');
        checkLoginStatus();
    }
}

// Toast notification
function showToast(message, type = 'success') {
    const existingToast = document.querySelector('.toast');
    if (existingToast) {
        existingToast.remove();
    }

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);

    setTimeout(() => toast.classList.add('show'), 100);

    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Cập nhật số lượng giỏ hàng
function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const cartBadge = document.getElementById('cartBadge');
    if (cartBadge) {
        cartBadge.textContent = cart.length;
    }
}

// Xử lý thumbnail images
function setupThumbnailImages() {
    const thumbnails = document.querySelectorAll('.thumbnail');
    const mainImage = document.getElementById('mainImage');
    
    thumbnails.forEach(thumbnail => {
        thumbnail.addEventListener('click', function() {
            // Cập nhật active state
            thumbnails.forEach(t => t.classList.remove('active'));
            this.classList.add('active');
            
            // Cập nhật ảnh chính
            const imageUrl = this.getAttribute('data-image');
            if (mainImage && imageUrl) {
                mainImage.src = imageUrl;
            }
        });
    });
}

// Xử lý chọn màu
function setupColorSelection() {
    const colorButtons = document.querySelectorAll('.color-btn');
    
    colorButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            colorButtons.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            // Có thể thêm logic cập nhật ảnh theo màu ở đây
            const color = this.getAttribute('data-color');
            console.log('Đã chọn màu:', color);
        });
    });
}

// Xử lý chọn size
function setupSizeSelection() {
    const sizeButtons = document.querySelectorAll('.size-btn');
    
    sizeButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            sizeButtons.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            const size = this.getAttribute('data-size');
            console.log('Đã chọn size:', size);
        });
    });
}

// Thêm vào giỏ hàng
function addToCart() {
    const selectedSize = document.querySelector('.size-btn.active');
    const selectedColor = document.querySelector('.color-btn.active');
    
    if (!selectedSize) {
        showToast('Vui lòng chọn size!', 'error');
        return;
    }
    
    if (!selectedColor) {
        showToast('Vui lòng chọn màu!', 'error');
        return;
    }
    
    const product = {
        id: Date.now(), // Tạo ID duy nhất
        name: "Giày Kamito Velocidad Play TF Fire Back",
        price: 474000,
        originalPrice: 499000,
        discount: "-5%",
        color: selectedColor.getAttribute('data-color'),
        size: selectedSize.getAttribute('data-size'),
        image: "https://via.placeholder.com/300x250/34a853/ffffff?text=Giày+Kamito+Velocidad",
        quantity: 1
    };
    
    // Lấy giỏ hàng hiện tại
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    
    // Kiểm tra xem sản phẩm đã có trong giỏ hàng chưa
    const existingProductIndex = cart.findIndex(item => 
        item.name === product.name && 
        item.color === product.color && 
        item.size === product.size
    );
    
    if (existingProductIndex !== -1) {
        // Nếu đã có, tăng số lượng
        cart[existingProductIndex].quantity += 1;
    } else {
        // Nếu chưa có, thêm mới
        cart.push(product);
    }
    
    // Lưu vào localStorage
    localStorage.setItem('cart', JSON.stringify(cart));
    
    // Cập nhật số lượng giỏ hàng
    updateCartCount();
    
    // Hiển thị thông báo
    showToast('Đã thêm vào giỏ hàng!', 'success');
    
    // Chuyển hướng đến giỏ hàng sau 1 giây
    setTimeout(() => {
        window.location.href = 'cart.html';
    }, 1000);
}

// Mua ngay
function buyNow() {
    const selectedSize = document.querySelector('.size-btn.active');
    const selectedColor = document.querySelector('.color-btn.active');
    
    if (!selectedSize) {
        showToast('Vui lòng chọn size!', 'error');
        return;
    }
    
    if (!selectedColor) {
        showToast('Vui lòng chọn màu!', 'error');
        return;
    }
    
    // Thêm vào giỏ hàng trước
    addToCart();
    
    // Sau đó chuyển hướng đến trang thanh toán
    // (có thể tạo trang checkout.html sau)
    showToast('Chuyển đến trang thanh toán...', 'success');
}

// Xử lý tìm kiếm
function setupSearchHandlers() {
    const searchButton = document.querySelector('.search-bar button');
    const searchInput = document.querySelector('.search-bar input');
    
    if (searchButton && searchInput) {
        searchButton.addEventListener('click', function() {
            const searchTerm = searchInput.value;
            if (searchTerm.trim()) {
                showToast(`Tìm kiếm: ${searchTerm}`, 'success');
            }
        });

        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                const searchTerm = this.value;
                if (searchTerm.trim()) {
                    showToast(`Tìm kiếm: ${searchTerm}`, 'success');
                }
            }
        });
    }
}

// Xử lý form newsletter
function setupNewsletterForm() {
    const newsletterForm = document.querySelector('form[style*="margin-top: 15px"]');
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const email = this.querySelector('input[type="email"]').value;
            showToast('Cảm ơn bạn đã đăng ký nhận ưu đãi!', 'success');
            this.reset();
        });
    }
}

// Load thông tin sản phẩm từ localStorage (nếu có)
function loadProductInfo() {
    const productId = localStorage.getItem('viewingProduct');
    if (productId) {
        // Có thể load thông tin sản phẩm từ database hoặc localStorage
        console.log('Đang xem sản phẩm ID:', productId);
        
        // Xóa product ID sau khi load
        localStorage.removeItem('viewingProduct');
    }
}

// Khởi tạo trang
function initPage() {
    checkLoginStatus();
    setupThumbnailImages();
    setupColorSelection();
    setupSizeSelection();
    setupSearchHandlers();
    setupNewsletterForm();
    loadProductInfo();
    updateCartCount();
}

// Chạy khi trang load xong
document.addEventListener('DOMContentLoaded', initPage);
