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

// Biến toàn cục cho giỏ hàng
let cartItems = [];
let suggestions = [];

// Khởi tạo trang
async function initCart() {
    await loadCartItems();
    await loadSuggestions();
    updateCart();
}

// Tải sản phẩm trong giỏ hàng từ MongoDB
async function loadCartItems() {
    try {
        const response = await fetch('/api/cart', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
        });
        
        if (response.ok) {
            const data = await response.json();
            cartItems = data.items || [];
        } else {
            console.error('Không thể tải giỏ hàng');
            // Fallback: sử dụng dữ liệu mẫu
            cartItems = [
                { id: 1, name: 'iPhone 15 Pro Max', price: 29990000, quantity: 1, image: '📱', details: 'Màu: Titan tự nhiên | Dung lượng: 256GB | Kích cỡ: NS' },
                { id: 2, name: 'MacBook Air M2', price: 24990000, quantity: 1, image: '💻', details: 'Màu: Bạc | Dung lượng: 512GB | RAM: 8GB | Kích cỡ: NS' }
            ];
        }
    } catch (error) {
        console.error('Lỗi khi tải giỏ hàng:', error);
        // Fallback: sử dụng dữ liệu mẫu
        cartItems = [
            { id: 1, name: 'iPhone 15 Pro Max', price: 29990000, quantity: 1, image: '📱', details: 'Màu: Titan tự nhiên | Dung lượng: 256GB | Kích cỡ: NS' },
            { id: 2, name: 'MacBook Air M2', price: 24990000, quantity: 1, image: '💻', details: 'Màu: Bạc | Dung lượng: 512GB | RAM: 8GB | Kích cỡ: NS' }
        ];
    }
}

// Tải sản phẩm gợi ý từ MongoDB
async function loadSuggestions() {
    try {
        const response = await fetch('/api/products/suggestions', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
        });
        
        if (response.ok) {
            const data = await response.json();
            suggestions = data.products || [];
        } else {
            console.error('Không thể tải sản phẩm gợi ý');
            // Fallback: sử dụng dữ liệu mẫu
            suggestions = [
                { id: 3, name: 'Apple Watch Series 9', price: 12990000, image: '⌚', details: 'Màu: Xanh dương | 45mm' },
                { id: 4, name: 'AirPods Pro 2', price: 6990000, image: '🎧', details: 'Chống ồn chủ động' },
                { id: 5, name: 'iPhone 15', price: 19990000, image: '📱', details: 'Màu: Xanh | 128GB' }
            ];
        }
    } catch (error) {
        console.error('Lỗi khi tải sản phẩm gợi ý:', error);
        // Fallback: sử dụng dữ liệu mẫu
        suggestions = [
            { id: 3, name: 'Apple Watch Series 9', price: 12990000, image: '⌚', details: 'Màu: Xanh dương | 45mm' },
            { id: 4, name: 'AirPods Pro 2', price: 6990000, image: '🎧', details: 'Chống ồn chủ động' },
            { id: 5, name: 'iPhone 15', price: 19990000, image: '📱', details: 'Màu: Xanh | 128GB' }
        ];
    }
}

// Cập nhật hiển thị giỏ hàng
function updateCart() {
    const cartContent = document.getElementById('cartContent');
    const emptyCart = document.getElementById('emptyCart');
    
    if (cartItems.length === 0) {
        cartContent.style.display = 'none';
        emptyCart.style.display = 'block';
    } else {
        cartContent.style.display = 'block';
        emptyCart.style.display = 'none';
        renderCartItems();
        renderSuggestions();
        updateCartDisplay();
    }
}

// Render sản phẩm trong giỏ hàng
function renderCartItems() {
    const cartItemsContainer = document.querySelector('.cart-items');
    cartItemsContainer.innerHTML = '';
    
    cartItems.forEach((item, index) => {
        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        cartItem.innerHTML = `
            <button class="remove-btn" onclick="removeItem(${index})" title="Xóa sản phẩm">×</button>
            <div class="cart-item-image">${item.image}</div>
            <div class="cart-item-details">
                <h3>${item.name}</h3>
                <p class="color-size">${item.details}</p>
            </div>
            <div class="cart-item-price">${formatPrice(item.price)}</div>
            <div class="cart-item-quantity">
                <button class="quantity-btn" onclick="changeQuantity(${index}, -1)">-</button>
                <input type="number" class="quantity-input" value="${item.quantity}" min="1" onchange="updateQuantity(${index}, this.value)">
                <button class="quantity-btn" onclick="changeQuantity(${index}, 1)">+</button>
            </div>
            <div class="cart-item-total">${formatPrice(item.price * item.quantity)}</div>
        `;
        cartItemsContainer.appendChild(cartItem);
    });
}

// Render sản phẩm gợi ý
function renderSuggestions() {
    const suggestionsContainer = document.querySelector('.suggestions-grid');
    if (!suggestionsContainer) return;
    
    suggestionsContainer.innerHTML = '';
    
    suggestions.forEach(product => {
        const suggestionItem = document.createElement('div');
        suggestionItem.className = 'suggestion-item';
        suggestionItem.onclick = () => addToCart(product.id);
        suggestionItem.innerHTML = `
            <div class="suggestion-image">${product.image}</div>
            <h4>${product.name}</h4>
            <p>${product.details}</p>
            <div class="suggestion-price">${formatPrice(product.price)}</div>
        `;
        suggestionsContainer.appendChild(suggestionItem);
    });
}

function updateCartDisplay() {
    updateTotal();
    updateItemCount();
}

function updateItemCount() {
    const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);
    const countElement = document.querySelector('.summary-row:first-child span:first-child');
    if (countElement) {
        countElement.textContent = `${totalItems} sản phẩm`;
    }
}

async function removeItem(index) {
    if (confirm('Bạn có chắc muốn xóa sản phẩm này khỏi giỏ hàng?')) {
        const itemToRemove = cartItems[index];
        try {
            const response = await fetch(`/api/cart/${itemToRemove.id}`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json'
                }
            });
            
            if (response.ok) {
                cartItems.splice(index, 1);
                updateCart();
            } else {
                alert('Không thể xóa sản phẩm. Vui lòng thử lại.');
            }
        } catch (error) {
            console.error('Lỗi khi xóa sản phẩm:', error);
            alert('Không thể xóa sản phẩm. Vui lòng thử lại.');
        }
    }
}

async function addToCart(productId) {
    try {
        const response = await fetch('/api/cart', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ productId, quantity: 1 })
        });
        
        if (response.ok) {
            await loadCartItems();
            updateCart();
            alert('Đã thêm sản phẩm vào giỏ hàng!');
        } else {
            alert('Không thể thêm sản phẩm. Vui lòng thử lại.');
        }
    } catch (error) {
        console.error('Lỗi khi thêm sản phẩm:', error);
        alert('Không thể thêm sản phẩm. Vui lòng thử lại.');
    }
}

async function updateCartItemInDatabase(item) {
    try {
        const response = await fetch(`/api/cart/${item.id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ quantity: item.quantity })
        });
        
        if (!response.ok) {
            console.error('Không thể cập nhật giỏ hàng');
        }
    } catch (error) {
        console.error('Lỗi khi cập nhật giỏ hàng:', error);
    }
}

function updateTotal() {
    let subtotal = 0;
    cartItems.forEach(item => {
        subtotal += item.price * item.quantity;
    });
    
    const vat = subtotal * 0.1; // 10% VAT
    const total = subtotal + vat;
    
    // Cập nhật hiển thị
    const subtotalElement = document.querySelector('.summary-row:first-child span:last-child');
    const totalElement = document.querySelector('.summary-row.total span:last-child');
    const vatElement = document.querySelector('.summary-row.tax-note span');
    
    if (subtotalElement) subtotalElement.textContent = formatPrice(subtotal);
    if (totalElement) totalElement.textContent = formatPrice(total);
    if (vatElement) vatElement.textContent = `(Đã bao gồm thuế ${formatPrice(vat)})`;
}

function formatPrice(price) {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
}

function showPromoCode() {
    const code = prompt('Nhập mã khuyến mãi của bạn:');
    if (code) {
        alert(`Mã khuyến mãi "${code}" đã được áp dụng!`);
    }
}

function checkout() {
    if (cartItems.length === 0) {
        alert('Giỏ hàng của bạn đang trống!');
        return;
    }
    
    alert('Chuyển hướng đến trang thanh toán...');
    // Ở đây có thể chuyển hướng đến trang thanh toán
}

function changeQuantity(index, change) {
    const newQuantity = cartItems[index].quantity + change;
    if (newQuantity >= 1) {
        cartItems[index].quantity = newQuantity;
        updateCartItemInDatabase(cartItems[index]);
        updateCart();
    }
}

function updateQuantity(index, newQuantity) {
    if (newQuantity >= 1) {
        cartItems[index].quantity = parseInt(newQuantity);
        updateCartItemInDatabase(cartItems[index]);
        updateCart();
    }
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
    setupSearchHandlers();
    initCart();
}

// Chạy khi trang load xong
document.addEventListener('DOMContentLoaded', initPage);
