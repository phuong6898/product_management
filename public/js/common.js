function createCommonHeader() {
    try {
        console.log('Creating common header...');
        const header = document.createElement('header');
        header.innerHTML = `
            <div class="top-nav">
                <div class="top-nav-content">
                    <div class="top-nav-left">
                        <a href="index.html">🏠 Trang chủ</a>
                        <a href="#news">📰 Tin tức</a>
                        <a href="#products">🛍️ Sản phẩm</a>
                        <a href="#contact">📞 Liên hệ</a>
                        <a href="#about">ℹ️ Giới thiệu</a>
                    </div>
                    <div class="top-nav-right">
                        <div id="userGreeting" class="user-greeting" style="display: none;"></div>
                        <a href="#" id="addProductLink" style="display: none; margin-right: 10px;">➕ Thêm sản phẩm</a>
                        <a href="login.html" id="loginLink" class="auth-link">🔑 Đăng nhập</a>
                        <a href="register.html" id="registerLink" class="auth-link">📝 Đăng ký</a>
                    </div>
                </div>
            </div>
            <div class="main-nav">
                <div class="nav-content">
                    <div class="logo">⚽ Shop Bóng Đá</div>
                    
                    <div class="search-bar">
                        <input type="text" id="searchInput" name="searchInput" placeholder="Tìm kiếm sản phẩm...">
                        <button type="button" id="searchButton">🔍</button>
                    </div>
                    
                    <div class="cart-link">
                        🛒 Giỏ hàng
                        <span class="cart-badge" id="cartBadge">0</span>
                    </div>
                </div>
            </div>
        `;
        
        // Insert header at the beginning of body
        document.body.insertBefore(header, document.body.firstChild);
        
        console.log('Header inserted into DOM');
        
        // Add event listeners
        setupHeaderEventListeners();
        
        console.log('Header created successfully');
        return header;
    } catch (error) {
        console.error('Error creating header:', error);
        return null;
    }
}

function setupHeaderEventListeners() {
    try {
        // Search functionality
        const searchInput = document.getElementById('searchInput');
        const searchButton = document.getElementById('searchButton');
        
        if (searchButton) {
            searchButton.addEventListener('click', function() {
                const query = searchInput ? searchInput.value.trim() : '';
                if (query) {
                    // Redirect to search results or filter products
                    console.log('Searching for:', query);
                    // You can implement search functionality here
                }
            });
        }
        
        if (searchInput) {
            searchInput.addEventListener('keypress', function(e) {
                if (e.key === 'Enter') {
                    if (searchButton) searchButton.click();
                }
            });
        }
        
        // Auth links: clear stale client state so user can re-login after server restart
        const loginLink = document.getElementById('loginLink');
        const registerLink = document.getElementById('registerLink');
        const onAuthLinkClick = function() {
            try {
                if (localStorage.getItem('user')) {
                    localStorage.removeItem('user');
                }
            } catch (_) {}
        };
        if (loginLink) loginLink.addEventListener('click', onAuthLinkClick);
        if (registerLink) registerLink.addEventListener('click', onAuthLinkClick);
        
        console.log('Header event listeners setup completed');
    } catch (error) {
        console.error('Error setting up header event listeners:', error);
    }
}

async function syncAuthState() {
    try {
        const res = await fetch('/auth/me', { credentials: 'include' });
        if (!res.ok) {
            // Keep existing local state to avoid wiping valid login
            return JSON.parse(localStorage.getItem('user')) || null;
        }
        const data = await res.json();
        if (data && data.user) {
            localStorage.setItem('user', JSON.stringify(data.user));
            return data.user;
        } else {
            localStorage.removeItem('user');
            return null;
        }
    } catch (e) {
        console.error('Lỗi mạng trong quá trình đồng bộ xác thực:', e.message);
        return JSON.parse(localStorage.getItem('user')) || null;
    }
}

function checkLoginStatus() {
    try {
        const user = JSON.parse(localStorage.getItem('user'));
        const userGreeting = document.getElementById('userGreeting');
        const loginLink = document.getElementById('loginLink');
        const registerLink = document.getElementById('registerLink');
        const addProductLink = document.getElementById('addProductLink');
        
        console.log('Checking login status, user:', user);
        console.log('Elements found:', { userGreeting, loginLink, registerLink, addProductLink });
        
        if (user) {
            if (userGreeting) {
                userGreeting.style.display = 'block';
                userGreeting.innerHTML = `
                    Xin chào, ${user.name || user.username}
                    <a href="#" class="logout-link">🚪 Đăng xuất</a>
                `;
                const logoutLink = userGreeting.querySelector('.logout-link');
                if (logoutLink) {
                    logoutLink.addEventListener('click', function(e) {
                        e.preventDefault();
                        if (typeof logout === 'function') {
                            logout();
                        }
                    });
                }
            }
            if (loginLink) loginLink.style.display = 'none';
            if (registerLink) registerLink.style.display = 'none';
            
            if (user.role === 'admin' && addProductLink) {
                addProductLink.style.display = 'inline';
                addProductLink.onclick = function() {
                    if (typeof showAddProductModal === 'function') {
                        showAddProductModal();
                    } else {
                        console.log('Add product modal not available on this page');
                    }
                };
            }
        } else {
            if (userGreeting) userGreeting.style.display = 'none';
            if (loginLink) {
                loginLink.style.display = 'inline';
                console.log('Login link displayed:', loginLink.href);
            }
            if (registerLink) {
                registerLink.style.display = 'inline';
                console.log('Register link displayed:', registerLink.href);
            }
            if (addProductLink) addProductLink.style.display = 'none';
        }
        
        console.log('Login status check completed');
    } catch (error) {
        console.error('Error in checkLoginStatus:', error);
    }
}

async function logout() {
    try {
        await fetch('/auth/logout', { method: 'POST', credentials: 'include' });
    } catch (_) {}
    localStorage.removeItem('user');
    localStorage.removeItem('cart');
    showToast('Đã đăng xuất thành công!', 'success');
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 500);
}

function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    
    // Add to page
    document.body.appendChild(toast);
    
    // Show toast
    setTimeout(() => toast.classList.add('show'), 100);
    
    // Hide and remove after 3 seconds
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        }, 300);
    }, 3000);
}

function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const cartBadge = document.getElementById('cartBadge');
    if (cartBadge) {
        cartBadge.textContent = cart.length;
    }
}

// Initialize common header when DOM is loaded
document.addEventListener('DOMContentLoaded', async function() {
    console.log('DOM loaded, initializing common header...');
    try {
        createCommonHeader();
        await syncAuthState();
        checkLoginStatus();
        updateCartCount();
        // Re-run shortly to avoid timing issues where header renders after first check
        setTimeout(checkLoginStatus, 50);
        setTimeout(checkLoginStatus, 200);
        console.log('Common header initialization completed');
    } catch (error) {
        console.error('Error during common header initialization:', error);
    }
});

// Fallback initialization if DOMContentLoaded already fired
if (document.readyState === 'loading') {
    console.log('DOM still loading, waiting for DOMContentLoaded...');
} else {
    console.log('DOM already loaded, initializing immediately...');
    (async function() {
        try {
            createCommonHeader();
            await syncAuthState();
            checkLoginStatus();
            updateCartCount();
            setTimeout(checkLoginStatus, 50);
            setTimeout(checkLoginStatus, 200);
            console.log('Common header initialization completed (immediate)');
        } catch (error) {
            console.error('Error during immediate common header initialization:', error);
        }
    })();
}
