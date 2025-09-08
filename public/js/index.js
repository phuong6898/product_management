function handleGoogleCallback() {
    const urlParams = new URLSearchParams(window.location.search);
    const googleAuth = urlParams.get('googleAuth');
    
    if (googleAuth) {
        try {
            const authData = JSON.parse(decodeURIComponent(googleAuth));
            
            if (authData.success && authData.user) {
                localStorage.setItem('user', JSON.stringify(authData.user));
                
                showToast('Đăng nhập Google thành công!', 'success');
                
                window.history.replaceState({}, document.title, window.location.pathname);
                
                checkLoginStatus();
                
                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 1000);
            } else {
                showToast(authData.message || 'Đăng nhập Google thất bại', 'error');
            }
        } catch (error) {
            console.error('Error parsing Google auth data:', error);
            showToast('Có lỗi xảy ra khi xử lý đăng nhập Google', 'error');
        }
    }
}

function checkLoginStatus() {
    const user = JSON.parse(localStorage.getItem('user'));
    const userGreeting = document.getElementById('userGreeting');
    const loginLink = document.getElementById('loginLink');
    const registerLink = document.getElementById('registerLink');
    const addProductLink = document.getElementById('addProductLink');
    
    if (user) {
        userGreeting.style.display = 'block';
        userGreeting.innerHTML = `
            Xin chào, ${user.name || user.username} 
            <a href="#" onclick="logout()" class="logout-link">🚪 Đăng xuất</a>
        `;
        loginLink.style.display = 'none';
        registerLink.style.display = 'none';
        
        if (user.role === 'admin' && addProductLink) {
            addProductLink.style.display = 'inline';
            addProductLink.onclick = function() {
                showAddProductModal();
            };
        }
    } else {
        userGreeting.style.display = 'none';
        loginLink.style.display = 'inline';
        registerLink.style.display = 'inline';
        if (addProductLink) {
            addProductLink.style.display = 'none';
        }
    }
}

function logout() {
    try {
        fetch('/auth/logout', { method: 'POST', credentials: 'include' });
    } catch (_) {}
    localStorage.removeItem('user');
    localStorage.removeItem('cart');
    window.location.href = 'index.html';
}

function showAddProductModal() {
    const modal = document.getElementById('addProductModal');
    modal.style.display = 'flex';
    
    document.getElementById('addProductForm').reset();
    
    const originalPriceInput = document.getElementById('originalPrice');
    const discountPercentInput = document.getElementById('discountPercent');
    const currentPriceInput = document.getElementById('currentPrice');
    
    if (originalPriceInput && discountPercentInput && currentPriceInput) {
        originalPriceInput.value = '';
        discountPercentInput.value = '0';
        currentPriceInput.value = '';
    }
    
    setupImagePreview('productImage', 'uploadPreview');
    
    setupPriceCalculation();
    
    // Thêm event listener cho nút Hủy
    const cancelBtn = document.getElementById('addCancelBtn');
    if (cancelBtn) {
        cancelBtn.addEventListener('click', closeAddProductModal);
    }
}

function closeAddProductModal() {
    const modal = document.getElementById('addProductModal');
    if (modal) {
        modal.style.display = 'none';
    }
    
    // Reset form
    const form = document.getElementById('addProductForm');
    if (form) {
        form.reset();
    }
    
    // Reset image preview
    const uploadPreview = document.getElementById('uploadPreview');
    if (uploadPreview) {
        uploadPreview.innerHTML = '<div class="upload-placeholder" style="color:#888;font-size:14px;"><span>📷 Chọn ảnh để upload</span></div>';
    }
}

async function addNewProduct(productData) {
    try {
        const formData = new FormData();
        formData.append('name', productData.name);
        formData.append('category', productData.category);
        formData.append('originalPrice', productData.originalPrice);
        formData.append('discountPercent', productData.discountPercent);
        formData.append('currentPrice', productData.currentPrice);
        formData.append('promo', productData.promo || '');
        
        const imageFile = document.getElementById('productImage').files[0];
        if (imageFile) {
            formData.append('image', imageFile);
        }
        
        const response = await fetch('/products', {
            method: 'POST',
            credentials: 'include',
            body: formData
        });
        
        if (!response.ok) {
            const errText = await response.text();
            throw new Error(errText || 'Network response was not ok');
        }
        
        const result = await response.json();
        
        if (result.success) {
            showToast('Thêm sản phẩm thành công!', 'success');
            closeAddProductModal();
            renderProducts();
        } else {
            showToast(result.message || 'Thêm sản phẩm thất bại!', 'error');
        }
    } catch (error) {
        console.error('Error adding product:', error);
        showToast('Lỗi khi thêm sản phẩm!', 'error');
    }
}

async function softDeleteProduct(productId) {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user || user.role !== 'admin') {
        showToast('Bạn không có quyền xóa sản phẩm!', 'error');
        return;
    }
    
    if (confirm('Bạn có chắc muốn xóa sản phẩm này?')) {
        try {
            await deleteProductAPI(productId);
            showToast('Đã xóa sản phẩm thành công!', 'success');
            
            setTimeout(() => {
                location.reload();
            }, 1000);
        } catch (error) {
            showToast(error.message, 'error');
        }
    }
}

async function editProduct(productId) {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user || user.role !== 'admin') {
        showToast('Bạn không có quyền sửa sản phẩm!', 'error');
        return;
    }
    
    try {
        const response = await fetch(`/products/${productId}`, { credentials: 'include' });
        if (!response.ok) {
            throw new Error('Không thể lấy thông tin sản phẩm');
        }
        const result = await response.json();
        const product = result.product || result.data;
        
        if (product) {
            showEditProductModal(product);
        }
    } catch (error) {
        showToast('Lỗi khi lấy thông tin sản phẩm', 'error');
    }
}

function showEditProductModal(product) {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0,0,0,0.5);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 1000;
    `;
    
    modal.innerHTML = `
        <div style="background:#fff;padding:24px;border-radius:14px;max-width:560px;width:92%;">
            <h3 style="margin:0 0 16px 0;">✏️ Sửa sản phẩm</h3>
            <form id="editProductForm">
                <input type="hidden" id="editProductId" value="${product._id}">
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;">
                    <div>
                        <label style="display:block;margin-bottom:6px;">Tên sản phẩm:</label>
                        <input type="text" id="editProductName" value="${product.name}" required style="width:100%;padding:10px;border:1px solid #ddd;border-radius:8px;">
                    </div>
                    <div>
                        <label style="display:block;margin-bottom:6px;">Danh mục:</label>
                        <select id="editProductCategory" required style="width:100%;padding:10px;border:1px solid #ddd;border-radius:8px;">
                            <option value="khuyến mãi" ${product.category === 'khuyến mãi' ? 'selected' : ''}>Sản phẩm khuyến mãi</option>
                            <option value="găng tay" ${product.category === 'găng tay' ? 'selected' : ''}>Găng tay thủ môn</option>
                            <option value="quần áo" ${product.category === 'quần áo' ? 'selected' : ''}>Quần áo bóng đá</option>
                            <option value="giày" ${product.category === 'giày' ? 'selected' : ''}>Giày bóng đá</option>
                            <option value="phụ kiện" ${product.category === 'phụ kiện' ? 'selected' : ''}>Phụ kiện đá bóng</option>
                        </select>
                    </div>
                    <div>
                        <label style="display:block;margin-bottom:6px;">Giá gốc (VNĐ):</label>
                        <input type="number" id="editOriginalPrice" value="${product.originalPrice}" required style="width:100%;padding:10px;border:1px solid #ddd;border-radius:8px;">
                    </div>
                    <div>
                        <label style="display:block;margin-bottom:6px;">% Giảm giá:</label>
                        <input type="number" id="editDiscountPercent" value="${(product.discountPercent ?? parseInt(String(product.discount||'0').replace('%','')))||0}" min="0" max="100" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:8px;">
                    </div>
                    <div>
                        <label style="display:block;margin-bottom:6px;">Giá hiện tại (VNĐ):</label>
                        <input type="number" id="editCurrentPrice" value="${product.currentPrice}" readonly style="width:100%;padding:10px;border:1px solid #ddd;border-radius:8px;background:#f8f9fa;">
                    </div>
                    <div>
                        <label style="display:block;margin-bottom:6px;">Khuyến mãi/Mô tả ngắn:</label>
                        <input type="text" id="editPromo" value="${product.promo||''}" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:8px;">
                    </div>
                    <div style="grid-column:1 / -1;">
                        <label style="display:block;margin-bottom:6px;">URL ảnh sản phẩm:</label>
                        <input type="url" id="editProductImage" value="${product.image||''}" required style="width:100%;padding:10px;border:1px solid #ddd;border-radius:8px;">
                    </div>
                </div>
                <div style="display:flex;gap:10px;justify-content:flex-end;margin-top:16px;">
                    <button type="button" id="editCancelBtn" style="padding:10px 16px;border:none;background:#6c757d;color:#fff;border-radius:8px;cursor:pointer;">Hủy</button>
                    <button type="submit" id="editSaveBtn" style="padding:10px 16px;border:none;background:#17a2b8;color:#fff;border-radius:8px;cursor:pointer;">Lưu thay đổi</button>
                </div>
            </form>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Thiết lập tính giá hiện tại tự động
    const originalEl = document.getElementById('editOriginalPrice');
    const discountEl = document.getElementById('editDiscountPercent');
    const currentEl = document.getElementById('editCurrentPrice');
    
    if (originalEl && discountEl && currentEl) {
        const recalc = () => {
            const originalPrice = parseFloat(originalEl.value) || 0;
            const discountPercent = parseFloat(discountEl.value) || 0;
            const currentPrice = Math.round(originalPrice - (originalPrice * discountPercent / 100));
            currentEl.value = currentPrice;
        };
        
        // Gắn event listeners cho cả input và change
        originalEl.addEventListener('input', recalc);
        originalEl.addEventListener('change', recalc);
        originalEl.addEventListener('keyup', recalc);
        
        discountEl.addEventListener('input', recalc);
        discountEl.addEventListener('change', recalc);
        discountEl.addEventListener('keyup', recalc);
        
        // Tính giá ban đầu
        recalc();
    }

    const formEl = modal.querySelector('#editProductForm');
    const cancelBtn = modal.querySelector('#editCancelBtn');
    
    if (cancelBtn) {
        cancelBtn.addEventListener('click', (e) => {
            e.preventDefault();
            closeEditProductModal(modal);
        });
    }

    if (formEl) {
        formEl.addEventListener('submit', async function(e) {
            e.preventDefault();
            const productId = product._id;
            
            if (!productId) {
                showToast('Không tìm thấy ID sản phẩm', 'error');
                return;
            }
            
            // Lấy giá trị từ form
            const nameVal = document.getElementById('editProductName').value || product.name;
            const categoryVal = document.getElementById('editProductCategory').value || product.category;
            const originalPriceVal = parseFloat(document.getElementById('editOriginalPrice').value) || product.originalPrice;
            const discountPercentVal = parseFloat(document.getElementById('editDiscountPercent').value) || 0;
            const currentPriceVal = parseFloat(document.getElementById('editCurrentPrice').value) || product.currentPrice;
            const promoVal = document.getElementById('editPromo').value || product.promo || '';
            const imageVal = document.getElementById('editProductImage').value || product.image;
            
            // Tạo object cập nhật
            const updatedProduct = {
                name: nameVal,
                category: categoryVal,
                originalPrice: originalPriceVal,
                discountPercent: discountPercentVal,
                currentPrice: currentPriceVal,
                promo: promoVal,
                image: imageVal
            };
            
            try {
                await updateProductAPI(productId, updatedProduct);
                showToast('Cập nhật sản phẩm thành công!', 'success');
                closeEditProductModal(modal);
                renderProducts(); // Refresh danh sách sản phẩm
            } catch (err) {
                console.error('Lỗi khi cập nhật sản phẩm:', err);
                showToast(err.message || 'Không thể cập nhật sản phẩm', 'error');
            }
        });
    }
}

// Close modal sửa sản phẩm
function closeEditProductModal(targetModal) {
    const modal = targetModal || document.querySelector('.modal');
    if (modal && modal.parentNode) modal.parentNode.removeChild(modal);
}

// Cập nhật sản phẩm
async function updateProduct(productId, updatedProduct) {
    try {
        await updateProductAPI(productId, updatedProduct);
        showToast('Cập nhật sản phẩm thành công!', 'success');
        
        // Refresh trang
        setTimeout(() => {
            location.reload();
        }, 1000);
    } catch (error) {
        showToast(error.message, 'error');
        throw error;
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

// Banner Slider
let currentBannerSlide = 0;

function showBannerSlide(index) {
    if (index < 0) index = 2;
    if (index > 2) index = 0;
    
    currentBannerSlide = index;
    const bannerContainer = document.getElementById('bannerContainer');
    if (bannerContainer) {
        bannerContainer.style.transform = `translateX(-${index * 100}%)`;
    }
    
    const bannerDots = document.querySelectorAll('.banner-dot');
    bannerDots.forEach((dot, i) => {
        dot.classList.toggle('active', i === index);
    });
}

function setupBannerSlider() {
    const prevBtn = document.getElementById('bannerPrev');
    const nextBtn = document.getElementById('bannerNext');
    const bannerDots = document.querySelectorAll('.banner-dot');
    
    if (prevBtn) prevBtn.addEventListener('click', () => showBannerSlide(currentBannerSlide - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => showBannerSlide(currentBannerSlide + 1));
    
    bannerDots.forEach((dot, index) => {
        dot.addEventListener('click', () => showBannerSlide(index));
    });

    setInterval(() => showBannerSlide(currentBannerSlide + 1), 5000);
}

let currentBlogSlide = 0;
const blogSlider = document.getElementById('blogSlider');
const totalBlogSlides = 4;

function showBlogSlide(index) {
    if (index < 0) index = totalBlogSlides - 3;
    if (index > totalBlogSlides - 3) index = 0;
    
    currentBlogSlide = index;
    const blogSlider = document.getElementById('blogSlider');
    if (blogSlider) {
        blogSlider.style.transform = `translateX(-${index * 33.333}%)`;
    }
    
    const prevBtn = document.getElementById('blogPrev');
    const nextBtn = document.getElementById('blogNext');
    
    if (prevBtn) prevBtn.disabled = index === 0;
    if (nextBtn) nextBtn.disabled = index === totalBlogSlides - 3;
}

function setupBlogSlider() {
    const prevBtn = document.getElementById('blogPrev');
    const nextBtn = document.getElementById('blogNext');
    
    if (prevBtn) prevBtn.addEventListener('click', () => showBlogSlide(currentBlogSlide - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => showBlogSlide(currentBlogSlide + 1));
}

class ProductGrid {
    constructor(gridId, products, maxItems = 4) {
        this.grid = document.getElementById(gridId);
        this.products = products;
        this.maxItems = maxItems;
        
        this.init();
    }
    
    init() {
        this.render();
    }
    
    render() {
        if (!this.grid) return;
        
        const displayProducts = this.products.slice(0, this.maxItems);
        const user = JSON.parse(localStorage.getItem('user'));
        const isAdmin = user && user.role === 'admin';
                
        this.grid.innerHTML = displayProducts.map(product => `
            <div class="product-slide">
                <div class="product-card">
                    <div class="product-image" data-product-id="${product._id}">
                        <img src="${product.image}" alt="${product.name}">
                        <div class="product-discount">${product.discount}</div>
                    </div>
                    <div class="product-info">
                        <h3 class="product-name" data-product-id="${product._id}">${product.name}</h3>
                        <div class="product-price">
                            <span class="current-price">${formatPrice(product.currentPrice)}</span>
                            <span class="original-price">${formatPrice(product.originalPrice)}</span>
                        </div>
                        <div class="product-promo">${product.promo}</div>
                        ${isAdmin ? `
                            <div class="admin-actions" style="margin-top: 10px; display: flex; gap: 8px;">
                                <button class="edit-btn" data-product-id="${product._id}" style="background: #17a2b8; color: white; border: none; padding: 6px 12px; border-radius: 6px; cursor: pointer; font-size: 0.9em;">✏️ Sửa</button>
                                <button class="delete-btn" data-product-id="${product._id}" style="background: #dc3545; color: white; border: none; padding: 6px 12px; border-radius: 6px; cursor: pointer; font-size: 0.9em;">🗑️ Xóa</button>
                            </div>
                        ` : ''}
                    </div>
                </div>
            </div>
        `).join('');
        
        this.addEventListeners();
    }
    
    addEventListeners() {
        this.grid.querySelectorAll('.product-image').forEach(element => {
            element.addEventListener('click', (e) => {
                const productId = e.currentTarget.dataset.productId;
                viewProduct(productId);
            });
        });
        
        this.grid.querySelectorAll('.product-name').forEach(element => {
            element.addEventListener('click', (e) => {
                const productId = e.currentTarget.dataset.productId;
                viewProduct(productId);
            });
        });
        
        this.grid.querySelectorAll('.edit-btn').forEach(element => {
            element.addEventListener('click', (e) => {
                const productId = e.currentTarget.dataset.productId;
                editProduct(productId);
            });
        });
        
        this.grid.querySelectorAll('.delete-btn').forEach(element => {
            element.addEventListener('click', (e) => {
                const productId = e.currentTarget.dataset.productId;
                softDeleteProduct(productId);
            });
        });
    }
}

async function renderProducts() {
    try {
        const productGrids = document.querySelectorAll('.product-slider');
        productGrids.forEach(grid => {
            grid.innerHTML = '<div style="text-align: center; padding: 20px;">Đang tải sản phẩm...</div>';
        });


        const allProducts = await fetchProductsAPI();
        
        if (allProducts.length === 0) {
            productGrids.forEach(grid => {
                grid.innerHTML = '<div style="text-align: center; padding: 20px;">Không có sản phẩm nào</div>';
            });
            return;
        }
        
        const categorizedProducts = {
            'khuyến mãi': allProducts.filter(p => p.category === 'khuyến mãi'),
            'găng tay': allProducts.filter(p => p.category === 'găng tay'),
            'quần áo': allProducts.filter(p => p.category === 'quần áo'),
            'giày': allProducts.filter(p => p.category === 'giày'),
            'phụ kiện': allProducts.filter(p => p.category === 'phụ kiện')
        };
        
        new ProductGrid('promotionalGrid', categorizedProducts['khuyến mãi'], 4);
        new ProductGrid('goalkeeperGrid', categorizedProducts['găng tay'], 4);
        new ProductGrid('apparelGrid', categorizedProducts['quần áo'], 4);
        new ProductGrid('shoesGrid', categorizedProducts['giày'], 4);
        new ProductGrid('accessoriesGrid', categorizedProducts['phụ kiện'], 4);
        
    } catch (error) {
        console.error('Lỗi khi render sản phẩm:', error);
        showToast('Lỗi khi tải danh sách sản phẩm', 'error');
    }
}

function formatPrice(price) {
    return new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND'
    }).format(price);
}

function viewProduct(productId) {
    localStorage.setItem('viewingProduct', productId);
    window.location.href = 'product-detail.html';
}

function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const cartBadge = document.getElementById('cartBadge');
    if (cartBadge) {
        cartBadge.textContent = cart.length;
    }
}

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

function setupImagePreview(inputId, previewId) {
    const input = document.getElementById(inputId);
    const preview = document.getElementById(previewId);
    
    if (input && preview) {
        input.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(e) {
                    preview.innerHTML = `<img src="${e.target.result}" class="preview-image" alt="Preview">`;
                };
                reader.readAsDataURL(file);
            } else {
                preview.innerHTML = '<div class="upload-placeholder"><span>📷 Chọn ảnh để upload</span></div>';
            }
        });
    }
}

document.addEventListener('DOMContentLoaded', function() {
    setupBannerSlider();
    
    setupProductSliders();
    
    setupBlogSlider();
    
    setupSearchHandlers();
    
    setupNewsletterForm();
    
    setupAddProductButtons();
    
    updateAdminControls();
    
    setupPriceCalculation();
    
    setupImagePreview('productImage', 'uploadPreview');
    setupImagePreview('editProductImage', 'editUploadPreview');
    
    document.getElementById('addProductForm').addEventListener('submit', function(e) {
        e.preventDefault();
        
        const productData = {
            name: document.getElementById('productName').value,
            category: document.getElementById('productCategory').value,
            originalPrice: parseFloat(document.getElementById('originalPrice').value),
            discountPercent: parseFloat(document.getElementById('discountPercent').value),
            currentPrice: parseFloat(document.getElementById('currentPrice').value),
            promo: document.getElementById('productPromo').value
        };
        
        if (!productData.name || !productData.category || !productData.originalPrice) {
            showToast('Vui lòng điền đầy đủ thông tin bắt buộc!', 'error');
            return;
        }
        
        const imageFile = document.getElementById('productImage').files[0];
        if (!imageFile) {
            showToast('Vui lòng chọn hình ảnh sản phẩm!', 'error');
            return;
        }
        
        addNewProduct(productData);
    });
    
    renderProducts();
    
    handleGoogleCallback();
});

async function fetchProductsAPI() {
    try {
        const response = await fetch('/products');
        if (!response.ok) {
            throw new Error('Lỗi khi lấy danh sách sản phẩm');
        }
        const result = await response.json();
        return result.products || result.data || [];
    } catch (error) {
        console.error('Lỗi khi fetch sản phẩm:', error);
        showToast('Lỗi khi tải danh sách sản phẩm', 'error');
        return [];
    }
}

async function fetchProductsByCategoryAPI(category) {
    try {
        const response = await fetch(`/products/category/${encodeURIComponent(category)}`);
        if (!response.ok) {
            throw new Error(`Lỗi khi lấy sản phẩm ${category}`);
        }
        const result = await response.json();
        return result.products || result.data || [];
    } catch (error) {
        console.error(`Lỗi khi fetch sản phẩm ${category}:`, error);
        showToast(`Lỗi khi tải sản phẩm ${category}`, 'error');
        return [];
    }
}

async function createProductAPI(productData) {
    try {
        const response = await fetch('/products', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include',
            body: JSON.stringify(productData)
        });
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Lỗi khi tạo sản phẩm');
        }
        const result = await response.json();
        return result.product || result.data;
    } catch (error) {
        console.error('Lỗi khi tạo sản phẩm:', error);
        throw error;
    }
}

async function updateProductAPI(productId, productData) {
    try {
        const formData = new FormData();
        
        // Thêm các trường dữ liệu vào FormData
        Object.keys(productData).forEach(key => {
            if (productData[key] !== undefined && productData[key] !== null) {
                formData.append(key, productData[key]);
            }
        });
        
        const response = await fetch(`/products/${productId}`, {
            method: 'PUT',
            credentials: 'include',
            body: formData
        });
        
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Lỗi khi cập nhật sản phẩm');
        }
        
        const result = await response.json();
        return result.product || result.data;
    } catch (error) {
        console.error('Lỗi khi cập nhật sản phẩm:', error);
        throw error;
    }
}

async function deleteProductAPI(productId) {
    try {
        const response = await fetch(`/products/${productId}`, {
            method: 'DELETE'
        });
        
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Lỗi khi xóa sản phẩm');
        }
        
        return true;
    } catch (error) {
        console.error('Lỗi khi xóa sản phẩm:', error);
        throw error;
    }
}

function updateAdminControls() {
    const user = JSON.parse(localStorage.getItem('user'));
    const addProductButtons = document.querySelectorAll('.add-product-btn');
    
    if (user && user.role === 'admin') {
        addProductButtons.forEach(btn => {
            btn.style.display = 'flex';
        });
    } else {
        addProductButtons.forEach(btn => {
            btn.style.display = 'none';
        });
    }
}

function calculateCurrentPrice(originalPrice, discountPercent) {
    if (!originalPrice || !discountPercent) return originalPrice;
    const discount = (originalPrice * discountPercent) / 100;
    return Math.round(originalPrice - discount);
}

function setupPriceCalculation() {
    const originalPriceInput = document.getElementById('originalPrice');
    const discountPercentInput = document.getElementById('discountPercent');
    const currentPriceInput = document.getElementById('currentPrice');
    
    if (originalPriceInput && discountPercentInput && currentPriceInput) {
        const updatePrice = () => {
            const originalPrice = parseFloat(originalPriceInput.value) || 0;
            const discountPercent = parseFloat(discountPercentInput.value) || 0;
            const currentPrice = calculateCurrentPrice(originalPrice, discountPercent);
            currentPriceInput.value = currentPrice;
        };
        
        originalPriceInput.addEventListener('input', updatePrice);
        discountPercentInput.addEventListener('input', updatePrice);
        originalPriceInput.addEventListener('keydown', function(e) {
            if (e.key === 'ArrowUp') {
                e.preventDefault();
                const value = parseFloat(originalPriceInput.value) || 0;
                originalPriceInput.value = value + 100000;
                updatePrice();
            }
        });
    }
    
    const editOriginalPriceInput = document.getElementById('editOriginalPrice');
    const editDiscountPercentInput = document.getElementById('editDiscountPercent');
    const editCurrentPriceInput = document.getElementById('editCurrentPrice');
    
    if (editOriginalPriceInput && editDiscountPercentInput && editCurrentPriceInput) {
        const updateEditPrice = () => {
            const originalPrice = parseFloat(editOriginalPriceInput.value) || 0;
            const discountPercent = parseFloat(editDiscountPercentInput.value) || 0;
            const currentPrice = calculateCurrentPrice(originalPrice, discountPercent);
            editCurrentPriceInput.value = currentPrice;
        };
        
        editOriginalPriceInput.addEventListener('input', updateEditPrice);
        editDiscountPercentInput.addEventListener('input', updateEditPrice);
        editOriginalPriceInput.addEventListener('keydown', function(e) {
            if (e.key === 'ArrowUp') {
                e.preventDefault();
                const value = parseFloat(editOriginalPriceInput.value) || 0;
                editOriginalPriceInput.value = value + 100000;
                updateEditPrice();
            }
        });
    }
}

function setupAddProductButtons() {
    const addPromotionalBtn = document.getElementById('addPromotionalBtn');
    const addGlovesBtn = document.getElementById('addGlovesBtn');
    const addApparelBtn = document.getElementById('addApparelBtn');
    const addShoesBtn = document.getElementById('addShoesBtn');
    const addAccessoriesBtn = document.getElementById('addAccessoriesBtn');
    
    if (addPromotionalBtn) {
        addPromotionalBtn.addEventListener('click', () => {
            document.getElementById('productCategory').value = 'khuyến mãi';
            showAddProductModal();
        });
    }
    
    if (addGlovesBtn) {
        addGlovesBtn.addEventListener('click', () => {
            document.getElementById('productCategory').value = 'găng tay';
            showAddProductModal();
        });
    }
    
    if (addApparelBtn) {
        addApparelBtn.addEventListener('click', () => {
            document.getElementById('productCategory').value = 'quần áo';
            showAddProductModal();
        });
    }
    
    if (addShoesBtn) {
        addShoesBtn.addEventListener('click', () => {
            document.getElementById('productCategory').value = 'giày';
            showAddProductModal();
        });
    }
    
    if (addAccessoriesBtn) {
        addAccessoriesBtn.addEventListener('click', () => {
            document.getElementById('productCategory').value = 'phụ kiện';
            showAddProductModal();
        });
    }
}

function setupProductSliders() {
    console.log('Product sliders initialized');
}
