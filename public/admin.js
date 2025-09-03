let isAdminLoggedIn = false;

async function checkAdminLogin() {
    try {
        const response = await fetch('/api/users/session');
        const data = await response.json();
        if (data.message === 'Session active') {
            isAdminLoggedIn = true;
            document.getElementById('admin-status').textContent = `Admin: ${data.user.username}`;
            document.getElementById('admin-dashboard').style.display = 'block';
            fetchOrders();
            fetchUsers();
        } else {
            openLoginModal();
        }
    } catch (error) {
        openLoginModal();
    }
}

async function fetchOrders() {
    const response = await fetch('/api/orders');
    const orders = await response.json();
    const ordersList = document.getElementById('orders-list');
    ordersList.innerHTML = '';
    orders.forEach(order => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${order.id}</td>
            <td>${order.name}</td>
            <td>${order.address}</td>
            <td>${order.phone}</td>
            <td>${order.items.map(item => `${item.name} (x${item.quantity})`).join(', ')}</td>
            <td>${order.total.toLocaleString()} VNĐ</td>
            <td>${new Date(order.createdAt).toLocaleString()}</td>
        `;
        ordersList.appendChild(tr);
    });
}

async function fetchUsers() {
    const response = await fetch('/api/users');
    const users = await response.json();
    const usersList = document.getElementById('users-list');
    usersList.innerHTML = '';
    users.forEach(user => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${user.id}</td>
            <td>${user.username}</td>
            <td>${user.email}</td>
            <td><button class="delete-btn" onclick="deleteUser(${user.id})">Xóa</button></td>
        `;
        usersList.appendChild(tr);
    });
}

async function deleteUser(userId) {
    if (confirm('Bạn có chắc muốn xóa người dùng này?')) {
        await fetch(`/api/users/${userId}`, { method: 'DELETE' });
        fetchUsers();
    }
}

function openLoginModal() {
    const modal = document.getElementById('login-modal');
    if (modal) {
        modal.style.display = 'flex';
    }
}

function closeLoginModal() {
    const modal = document.getElementById('login-modal');
    if (modal) {
        modal.style.display = 'none';
    }
}

function showTab(tabId) {
    document.querySelectorAll('.tab-content').forEach(tab => tab.style.display = 'none');
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    document.getElementById(`${tabId}-tab`).style.display = 'block';
    document.querySelector(`button[onclick="showTab('${tabId}')"]`).classList.add('active');
}

document.addEventListener('DOMContentLoaded', () => {
    checkAdminLogin();

    const loginForm = document.getElementById('admin-login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const username = document.getElementById('admin-username').value;
            const password = document.getElementById('admin-password').value;
            const response = await fetch('/api/users/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });
            const data = await response.json();
            if (data.message === 'Login successful') {
                isAdminLoggedIn = true;
                document.getElementById('admin-status').textContent = `Admin: ${data.user.username}`;
                document.getElementById('admin-dashboard').style.display = 'block';
                closeLoginModal();
                fetchOrders();
                fetchUsers();
            } else {
                alert('Đăng nhập thất bại: ' + data.message);
            }
        });
    }

    window.onclick = function(event) {
        const modal = document.getElementById('login-modal');
        if (event.target === modal) {
            modal.style.display = 'none';
        }
    };
});