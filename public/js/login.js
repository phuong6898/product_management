// Check if user is already logged in
function checkLoginStatus() {
    const user = JSON.parse(localStorage.getItem('user'));
    if (user) {
        // Redirect to home page if already logged in
        window.location.href = 'index.html';
    }
}

// Show message
function showMessage(message, type = 'error') {
    const errorDiv = document.getElementById('errorMessage');
    const successDiv = document.getElementById('successMessage');
    
    if (type === 'error') {
        errorDiv.textContent = message;
        errorDiv.style.display = 'block';
        successDiv.style.display = 'none';
    } else {
        successDiv.textContent = message;
        successDiv.style.display = 'block';
        errorDiv.style.display = 'none';
    }
}

// Hide all messages
function hideMessages() {
    document.getElementById('errorMessage').style.display = 'none';
    document.getElementById('successMessage').style.display = 'none';
}

// Handle login form submit
document.getElementById('loginForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;
    
    if (!username || !password) {
        showMessage('Vui lòng nhập đầy đủ thông tin!');
        return;
    }
    
    // Show loading state
    const loginBtn = document.getElementById('loginBtn');
    const loginText = document.getElementById('loginText');
    const loginLoading = document.getElementById('loginLoading');
    
    loginBtn.disabled = true;
    loginText.textContent = 'Đang đăng nhập...';
    loginLoading.style.display = 'inline-block';
    
    try {
        // Call login API
        const response = await fetch('/auth/local/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, password })
        });
        
        const data = await response.json();
        
        if (data.success) {
            // Store user info
            localStorage.setItem('user', JSON.stringify(data.user));
            
            showMessage('Đăng nhập thành công! Chuyển hướng...', 'success');
            
            // Redirect to home page after 1 second
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1000);
        } else {
            showMessage(data.message || 'Đăng nhập thất bại!');
        }
        
    } catch (error) {
        console.error('Login error:', error);
        showMessage('Lỗi kết nối server!');
    } finally {
        // Reset loading state
        loginBtn.disabled = false;
        loginText.textContent = '🚪 Đăng nhập';
        loginLoading.style.display = 'none';
    }
});

// Google Login
document.getElementById('googleLoginBtn').addEventListener('click', function() {
    console.log('Redirecting to Google OAuth...');
    window.location.href = '/auth/google';
});

// Hide messages when user starts typing
document.getElementById('username').addEventListener('input', hideMessages);
document.getElementById('password').addEventListener('input', hideMessages);

// Check login status on page load
document.addEventListener('DOMContentLoaded', checkLoginStatus);
