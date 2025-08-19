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

// Load thống kê
async function loadStats() {
    try {
        const response = await fetch('/admin/stats');
        if (!response.ok) {
            throw new Error('Không thể lấy thống kê');
        }
        
        const data = await response.json();
        if (data.success) {
            document.getElementById('totalUsers').textContent = data.data.totalUsers;
            document.getElementById('totalCustomers').textContent = data.data.totalCustomers;
            document.getElementById('totalEmployers').textContent = data.data.totalEmployers;
            document.getElementById('totalAdmins').textContent = data.data.totalAdmins;
        }
    } catch (error) {
        console.error('Lỗi load stats:', error);
        showMessage('Lỗi khi tải thống kê', 'error');
    }
}

// Load danh sách users
async function loadUsers() {
    try {
        const response = await fetch('/admin/users');
        if (!response.ok) {
            throw new Error('Không thể lấy danh sách users');
        }
        
        const data = await response.json();
        if (data.success) {
            renderUsersTable(data.data);
        }
    } catch (error) {
        console.error('Lỗi load users:', error);
        showMessage('Lỗi khi tải danh sách người dùng', 'error');
    }
}

// Render bảng users
function renderUsersTable(users) {
    const container = document.getElementById('usersTableContainer');
    
    if (users.length === 0) {
        container.innerHTML = '<div class="loading">Không có người dùng nào</div>';
        return;
    }
    
    const table = `
        <table class="users-table">
            <thead>
                <tr>
                    <th>Username</th>
                    <th>Email</th>
                    <th>Name</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Provider</th>
                    <th>Created</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
                ${users.map(user => `
                    <tr>
                        <td>${user.username || 'N/A'}</td>
                        <td>${user.email}</td>
                        <td>${user.name || 'N/A'}</td>
                        <td>
                            <span class="role-badge role-${user.role}">
                                ${getRoleDisplayName(user.role)}
                            </span>
                        </td>
                        <td>
                            <span class="status-badge status-${user.isActive ? 'active' : 'inactive'}">
                                ${user.isActive ? 'Kích hoạt' : 'Vô hiệu'}
                            </span>
                        </td>
                        <td>${user.provider}</td>
                        <td>${new Date(user.createdAt).toLocaleDateString('vi-VN')}</td>
                        <td>
                            <div class="action-buttons">
                                <button class="btn-edit" onclick="editUser('${user._id}')">
                                    ✏️
                                </button>
                                <button class="btn-toggle-status" onclick="toggleUserStatus('${user._id}', ${user.isActive})">
                                    ${user.isActive ? '🚫' : '✅'}
                                </button>
                                ${user.role === 'customer' ? `
                                    <button class="btn-delete" onclick="deleteUser('${user._id}')">
                                        🗑️
                                    </button>
                                ` : ''}
                            </div>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
    
    container.innerHTML = table;
}

// Lấy tên hiển thị cho role
function getRoleDisplayName(role) {
    const roleNames = {
        'admin': 'Admin',
        'employer': 'Nhân viên',
        'customer': 'Khách hàng'
    };
    return roleNames[role] || role;
}

// Edit user
async function editUser(userId) {
    try {
        const response = await fetch(`/admin/users/${userId}`);
        if (!response.ok) {
            throw new Error('Không thể lấy thông tin user');
        }
        
        const data = await response.json();
        if (data.success) {
            const user = data.data;
            
            // Populate form
            document.getElementById('editUserId').value = user._id;
            document.getElementById('editUsername').value = user.username || '';
            document.getElementById('editEmail').value = user.email;
            document.getElementById('editRole').value = user.role;
            document.getElementById('editStatus').value = user.isActive.toString();
            
            // Populate permissions
            document.getElementById('editManageUsers').checked = user.permissions?.manageUsers || false;
            document.getElementById('editManageProducts').checked = user.permissions?.manageProducts || false;
            document.getElementById('editManageOrders').checked = user.permissions?.manageOrders || false;
            document.getElementById('editViewAnalytics').checked = user.permissions?.viewAnalytics || false;
            
            // Show modal
            document.getElementById('editUserModal').style.display = 'block';
        }
    } catch (error) {
        console.error('Lỗi edit user:', error);
        showMessage('Lỗi khi lấy thông tin user', 'error');
    }
}

// Close modal
function closeModal() {
    document.getElementById('editUserModal').style.display = 'none';
}

// Toggle user status
async function toggleUserStatus(userId, currentStatus) {
    if (!confirm(`Bạn có chắc muốn ${currentStatus ? 'vô hiệu hóa' : 'kích hoạt'} user này?`)) {
        return;
    }
    
    try {
        const response = await fetch(`/admin/users/${userId}/status`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ isActive: !currentStatus })
        });
        
        if (!response.ok) {
            throw new Error('Không thể cập nhật trạng thái');
        }
        
        const data = await response.json();
        if (data.success) {
            showMessage(data.message, 'success');
            loadUsers();
            loadStats();
        }
    } catch (error) {
        console.error('Lỗi toggle status:', error);
        showMessage('Lỗi khi cập nhật trạng thái', 'error');
    }
}

// Delete user
async function deleteUser(userId) {
    if (!confirm('Bạn có chắc muốn xóa user này? Hành động này không thể hoàn tác!')) {
        return;
    }
    
    try {
        const response = await fetch(`/admin/users/${userId}`, {
            method: 'DELETE'
        });
        
        if (!response.ok) {
            throw new Error('Không thể xóa user');
        }
        
        const data = await response.json();
        if (data.success) {
            showMessage(data.message, 'success');
            loadUsers();
            loadStats();
        }
    } catch (error) {
        console.error('Lỗi delete user:', error);
        showMessage('Lỗi khi xóa user', 'error');
    }
}

// Handle form submit
document.getElementById('editUserForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const userId = document.getElementById('editUserId').value;
    const role = document.getElementById('editRole').value;
    const isActive = document.getElementById('editStatus').value === 'true';
    const permissions = {
        manageUsers: document.getElementById('editManageUsers').checked,
        manageProducts: document.getElementById('editManageProducts').checked,
        manageOrders: document.getElementById('editManageOrders').checked,
        viewAnalytics: document.getElementById('editViewAnalytics').checked
    };
    
    try {
        // Update role
        const roleResponse = await fetch(`/admin/users/${userId}/role`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ role })
        });
        
        if (!roleResponse.ok) {
            throw new Error('Không thể cập nhật role');
        }
        
        // Update permissions
        const permResponse = await fetch(`/admin/users/${userId}/permissions`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ permissions })
        });
        
        if (!permResponse.ok) {
            throw new Error('Không thể cập nhật quyền');
        }
        
        // Update status
        const statusResponse = await fetch(`/admin/users/${userId}/status`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ isActive })
        });
        
        if (!statusResponse.ok) {
            throw new Error('Không thể cập nhật trạng thái');
        }
        
        showMessage('Đã cập nhật user thành công!', 'success');
        closeModal();
        loadUsers();
        loadStats();
        
    } catch (error) {
        console.error('Lỗi update user:', error);
        showMessage('Lỗi khi cập nhật user', 'error');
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
    const modal = document.getElementById('editUserModal');
    if (event.target === modal) {
        closeModal();
    }
}

// Initialize admin panel
function initAdminPanel() {
    if (!checkAdminAccess()) {
        return;
    }
    
    loadStats();
    loadUsers();
}

// Run when page loads
document.addEventListener('DOMContentLoaded', initAdminPanel);
