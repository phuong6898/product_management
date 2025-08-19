// Kiểm tra quyền admin
function checkAdminAccess() {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user || user.role !== 'admin') {
        alert('Bạn không có quyền truy cập trang admin!');
        window.location.href = 'login.html';
        return false;
    }
    
    // Cập nhật greeting
    const adminGreeting = document.getElementById('adminGreeting');
    if (adminGreeting) {
        adminGreeting.textContent = `Xin chào, ${user.username || user.name}`;
    }
    
    return true;
}

// Load thống kê sản phẩm
async function loadProductStats() {
    try {
        // Tính toán thống kê từ dữ liệu mẫu
        const allProducts = getAllProducts();
        const totalProducts = allProducts.length;
        const categories = [...new Set(allProducts.map(p => p.category))];
        const totalCategories = categories.length;
        const totalPromo = allProducts.filter(p => p.category === 'promo').length;
        const totalActive = allProducts.length; // Tất cả sản phẩm đều active
        
        document.getElementById('totalProducts').textContent = totalProducts;
        document.getElementById('totalCategories').textContent = totalCategories;
        document.getElementById('totalPromo').textContent = totalPromo;
        document.getElementById('totalActive').textContent = totalActive;
        
    } catch (error) {
        console.error('Lỗi load stats:', error);
        showMessage('Lỗi khi tải thống kê', 'error');
    }
}

// Lấy tất cả sản phẩm từ dữ liệu mẫu
function getAllProducts() {
    const sampleProducts = {
        promo: [
            { id: 1, name: "Giày Bata Ráp Đế Peace", currentPrice: 175000, originalPrice: 185000, discount: "-5%", promo: "Tặng Combo Túi rút - Tất thể thao - Keo vải", image: "https://via.placeholder.com/300x250/ff6b35/ffffff?text=Giày+Bata", category: "promo" },
            { id: 2, name: "Giày Kamito Artista Play TF", currentPrice: 450000, originalPrice: 500000, discount: "-10%", promo: "Tặng vớ thể thao cao cấp", image: "https://via.placeholder.com/300x250/34a853/ffffff?text=Giày+Kamito", category: "promo" },
            { id: 3, name: "Giày Mizuno Monarcida Neo 3", currentPrice: 1200000, originalPrice: 1500000, discount: "-20%", promo: "Giảm giá cực sốc", image: "https://via.placeholder.com/300x250/6f42c1/ffffff?text=Giày+Mizuno", category: "promo" },
            { id: 4, name: "Giày Nike Mercurial Superfly", currentPrice: 2500000, originalPrice: 3000000, discount: "-17%", promo: "Tặng túi đựng giày", image: "https://via.placeholder.com/300x250/17a2b8/ffffff?text=Giày+Nike", category: "promo" }
        ],
        goalkeeper: [
            { id: 5, name: "Găng tay thủ môn Adidas", currentPrice: 350000, originalPrice: 400000, discount: "-12%", promo: "Chất liệu cao cấp", image: "https://via.placeholder.com/300x250/28a745/ffffff?text=Găng+tay+Adidas", category: "goalkeeper" },
            { id: 6, name: "Găng tay thủ môn Nike", currentPrice: 450000, originalPrice: 500000, discount: "-10%", promo: "Thiết kế hiện đại", image: "https://via.placeholder.com/300x250/dc3545/ffffff?text=Găng+tay+Nike", category: "goalkeeper" },
            { id: 7, name: "Găng tay thủ môn Puma", currentPrice: 300000, originalPrice: 350000, discount: "-14%", promo: "Giá tốt nhất", image: "https://via.placeholder.com/300x250/fd7e14/ffffff?text=Găng+tay+Puma", category: "goalkeeper" },
            { id: 8, name: "Găng tay thủ môn Under Armour", currentPrice: 400000, originalPrice: 450000, discount: "-11%", promo: "Chất lượng cao", image: "https://via.placeholder.com/300x250/6c757d/ffffff?text=Găng+tay+UA", category: "goalkeeper" }
        ],
        clothing: [
            { id: 9, name: "Áo đấu Barcelona 2024", currentPrice: 800000, originalPrice: 1000000, discount: "-20%", promo: "Áo chính thức", image: "https://via.placeholder.com/300x250/ff6b35/ffffff?text=Áo+Barcelona", category: "clothing" },
            { id: 10, name: "Áo đấu Real Madrid 2024", currentPrice: 850000, originalPrice: 1100000, discount: "-23%", promo: "Áo chính thức", image: "https://via.placeholder.com/300x250/34a853/ffffff?text=Áo+Real+Madrid", category: "clothing" },
            { id: 11, name: "Quần đá bóng Adidas", currentPrice: 300000, originalPrice: 350000, discount: "-14%", promo: "Chất liệu thoáng mát", image: "https://via.placeholder.com/300x250/6f42c1/ffffff?text=Quần+Adidas", category: "clothing" },
            { id: 12, name: "Áo khoác thể thao Nike", currentPrice: 600000, originalPrice: 700000, discount: "-14%", promo: "Thiết kế đẹp", image: "https://via.placeholder.com/300x250/17a2b8/ffffff?text=Áo+khoác+Nike", category: "clothing" }
        ],
        shoes: [
            { id: 13, name: "Giày đá bóng Adidas Predator", currentPrice: 1500000, originalPrice: 1800000, discount: "-17%", promo: "Giày chính hãng", image: "https://via.placeholder.com/300x250/28a745/ffffff?text=Giày+Adidas", category: "shoes" },
            { id: 14, name: "Giày đá bóng Nike Phantom", currentPrice: 1800000, originalPrice: 2200000, discount: "-18%", promo: "Công nghệ mới nhất", image: "https://via.placeholder.com/300x250/dc3545/ffffff?text=Giày+Nike", category: "shoes" },
            { id: 15, name: "Giày đá bóng Puma Future", currentPrice: 1200000, originalPrice: 1500000, discount: "-20%", promo: "Giá tốt nhất", image: "https://via.placeholder.com/300x250/fd7e14/ffffff?text=Giày+Puma", category: "shoes" },
            { id: 16, name: "Giày đá bóng Under Armour", currentPrice: 1000000, originalPrice: 1200000, discount: "-17%", promo: "Chất lượng cao", image: "https://via.placeholder.com/300x250/6c757d/ffffff?text=Giày+UA", category: "shoes" }
        ],
        accessories: [
            { id: 17, name: "Bóng đá Adidas Champions League", currentPrice: 250000, originalPrice: 300000, discount: "-17%", promo: "Bóng chính thức", image: "https://via.placeholder.com/300x250/ff6b35/ffffff?text=Bóng+Adidas", category: "accessories" },
            { id: 18, name: "Túi đựng đồ thể thao Nike", currentPrice: 150000, originalPrice: 180000, discount: "-17%", promo: "Túi đẹp", image: "https://via.placeholder.com/300x250/34a853/ffffff?text=Túi+Nike", category: "accessories" },
            { id: 19, name: "Vớ thể thao Adidas", currentPrice: 80000, originalPrice: 100000, discount: "-20%", promo: "Vớ cao cấp", image: "https://via.placeholder.com/300x250/6f42c1/ffffff?text=Vớ+Adidas", category: "accessories" },
            { id: 20, name: "Băng quấn đầu Nike", currentPrice: 50000, originalPrice: 60000, discount: "-17%", promo: "Băng đẹp", image: "https://via.placeholder.com/300x250/17a2b8/ffffff?text=Băng+Nike", category: "accessories" }
        ]
    };
    
    // Gộp tất cả sản phẩm thành 1 mảng
    const allProducts = [];
    Object.values(sampleProducts).forEach(category => {
        allProducts.push(...category);
    });
    
    return allProducts;
}

// Load danh sách sản phẩm
async function loadProducts() {
    try {
        const products = getAllProducts();
        renderProductsTable(products);
    } catch (error) {
        console.error('Lỗi load products:', error);
        showMessage('Lỗi khi tải danh sách sản phẩm', 'error');
    }
}

// Render bảng sản phẩm
function renderProductsTable(products) {
    const container = document.getElementById('productsTableContainer');
    
    if (products.length === 0) {
        container.innerHTML = '<div class="loading">Không có sản phẩm nào</div>';
        return;
    }
    
    const table = `
        <table class="products-table">
            <thead>
                <tr>
                    <th>Ảnh</th>
                    <th>Tên sản phẩm</th>
                    <th>Danh mục</th>
                    <th>Giá hiện tại</th>
                    <th>Giá gốc</th>
                    <th>Giảm giá</th>
                    <th>Khuyến mãi</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
                ${products.map(product => `
                    <tr>
                        <td>
                            <img src="${product.image}" alt="${product.name}" class="product-image-small">
                        </td>
                        <td>${product.name}</td>
                        <td>
                            <span class="category-badge category-${product.category}">
                                ${getCategoryDisplayName(product.category)}
                            </span>
                        </td>
                        <td><strong>${formatPrice(product.currentPrice)}</strong></td>
                        <td><del>${formatPrice(product.originalPrice)}</del></td>
                        <td><span style="color: #ff4757;">${product.discount}</span></td>
                        <td>${product.promo}</td>
                        <td>
                            <div class="action-buttons">
                                <button class="btn-edit" onclick="editProduct(${product.id})">
                                    ✏️
                                </button>
                                <button class="btn-delete" onclick="deleteProduct(${product.id})">
                                    🗑️
                                </button>
                            </div>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
    
    container.innerHTML = table;
}

// Lấy tên hiển thị cho danh mục
function getCategoryDisplayName(category) {
    const categoryNames = {
        'promo': 'Khuyến mãi',
        'goalkeeper': 'Thủ môn',
        'clothing': 'Quần áo',
        'shoes': 'Giày',
        'accessories': 'Phụ kiện'
    };
    return categoryNames[category] || category;
}

// Format giá tiền
function formatPrice(price) {
    return new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND'
    }).format(price);
}

// Show modal thêm sản phẩm
function showAddProductModal() {
    document.getElementById('modalTitle').textContent = '➕ Thêm sản phẩm mới';
    document.getElementById('productForm').reset();
    document.getElementById('productId').value = '';
    document.getElementById('productModal').style.display = 'block';
}

// Edit sản phẩm
function editProduct(productId) {
    const products = getAllProducts();
    const product = products.find(p => p.id === productId);
    
    if (product) {
        document.getElementById('modalTitle').textContent = '✏️ Chỉnh sửa sản phẩm';
        document.getElementById('productId').value = product.id;
        document.getElementById('productName').value = product.name;
        document.getElementById('productCategory').value = product.category;
        document.getElementById('currentPrice').value = product.currentPrice;
        document.getElementById('originalPrice').value = product.originalPrice;
        document.getElementById('discount').value = product.discount;
        document.getElementById('promo').value = product.promo;
        document.getElementById('productImage').value = product.image;
        
        document.getElementById('productModal').style.display = 'block';
    }
}

// Close modal
function closeModal() {
    document.getElementById('productModal').style.display = 'none';
}

// Delete sản phẩm
function deleteProduct(productId) {
    if (!confirm('Bạn có chắc muốn xóa sản phẩm này? Hành động này không thể hoàn tác!')) {
        return;
    }
    
    // Trong thực tế, gọi API để xóa
    showMessage('Đã xóa sản phẩm thành công!', 'success');
    loadProducts();
    loadProductStats();
}

// Handle form submit
document.getElementById('productForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const productId = document.getElementById('productId').value;
    const productData = {
        name: document.getElementById('productName').value,
        category: document.getElementById('productCategory').value,
        currentPrice: parseInt(document.getElementById('currentPrice').value),
        originalPrice: parseInt(document.getElementById('originalPrice').value),
        discount: document.getElementById('discount').value,
        promo: document.getElementById('promo').value,
        image: document.getElementById('productImage').value
    };
    
    try {
        if (productId) {
            // Update sản phẩm
            showMessage('Đã cập nhật sản phẩm thành công!', 'success');
        } else {
            // Thêm sản phẩm mới
            showMessage('Đã thêm sản phẩm mới thành công!', 'success');
        }
        
        closeModal();
        loadProducts();
        loadProductStats();
        
    } catch (error) {
        console.error('Lỗi save product:', error);
        showMessage('Lỗi khi lưu sản phẩm', 'error');
    }
});

// Show message
function showMessage(message, type = 'info') {
    const container = document.getElementById('messageContainer');
    const messageDiv = document.createElement('div');
    messageDiv.className = `${type}-message`;
    messageDiv.textContent = message;
    
    container.innerHTML = '';
    container.appendChild(messageDiv);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (messageDiv.parentNode) {
            messageDiv.parentNode.removeChild(messageDiv);
        }
    }, 5000);
}

// Logout
function logout() {
    localStorage.removeItem('user');
    window.location.href = 'login.html';
}

// Close modal when clicking outside
window.onclick = function(event) {
    const modal = document.getElementById('productModal');
    if (event.target === modal) {
        closeModal();
    }
}

// Initialize admin products panel
function initAdminProductsPanel() {
    if (!checkAdminAccess()) {
        return;
    }
    
    loadProductStats();
    loadProducts();
}

// Run when page loads
document.addEventListener('DOMContentLoaded', initAdminProductsPanel);
