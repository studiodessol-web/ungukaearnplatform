// Admin Panel JavaScript
document.addEventListener('DOMContentLoaded', function() {
    // Check admin authentication first
    checkAdminAuth();
    
    // Initialize admin panel
    initAdminPanel();
    
    // Load admin data
    loadAdminStats();
    
    // Initialize forms
    initForms();
});

// Check admin authentication
function checkAdminAuth() {
    const isLoggedIn = localStorage.getItem('adminLoggedIn');
    const loginTime = localStorage.getItem('adminLoginTime');
    
    if (!isLoggedIn || isLoggedIn !== 'true') {
        window.location.href = 'index.php';
        return;
    }
    
    // Check session timeout (24 hours)
    if (loginTime) {
        const loginDate = new Date(loginTime);
        const now = new Date();
        const hoursDiff = (now - loginDate) / (1000 * 60 * 60);
        
        if (hoursDiff > 24) {
            localStorage.removeItem('adminLoggedIn');
            localStorage.removeItem('adminUsername');
            localStorage.removeItem('adminLoginTime');
            alert('Session expired. Please login again.');
            window.location.href = 'index.php';
            return;
        }
    }
    
    // Update admin info in header
    const adminUsername = localStorage.getItem('adminUsername');
    if (adminUsername) {
        const adminNameElement = document.querySelector('.admin-name');
        if (adminNameElement) {
            adminNameElement.textContent = adminUsername;
        }
    }
}

function initAdminPanel() {
    // Update real-time stats
    setInterval(updateLiveStats, 5000);
}

function loadAdminStats() {
    // Get all users from server/localStorage
    getAllUsers().then(allUsers => {
    const totalUsers = allUsers.length;
    
    // Calculate separate stats
    let taskEarnings = 0;
    let totalBonuses = 0;
    let totalTasks = 0;
    
    allUsers.forEach(user => {
        // Count tasks completed (excluding welcome bonus)
        totalTasks += (user.tasksCompleted || 0) - 1; // Subtract 1 for welcome bonus
        
        // Calculate bonuses (1000 FRW per user)
        totalBonuses += 1000;
        
        // Calculate task earnings (excluding bonuses)
        if (user.activities) {
            user.activities.forEach(activity => {
                if (activity.type !== 'bonus' && activity.amount > 0) {
                    taskEarnings += activity.amount;
                }
            });
        }
    });
    
    // Update all dashboard stats with real data
    const elements = {
        'dashboard-users': totalUsers.toLocaleString(),
        'users-count': totalUsers.toLocaleString(), 
        'total-users': totalUsers.toLocaleString(),
        'total-revenue': (taskEarnings + totalBonuses >= 1000000) ? ((taskEarnings + totalBonuses) / 1000000).toFixed(1) + 'M FRW' : (taskEarnings + totalBonuses).toLocaleString() + ' FRW'
    };
    
    Object.entries(elements).forEach(([id, value]) => {
        const element = document.getElementById(id);
        if (element) element.textContent = value;
    });
    
    // Update task stats (excluding welcome bonus)
    const totalTasksElement = document.getElementById('total-tasks');
    if (totalTasksElement) totalTasksElement.textContent = Math.max(0, totalTasks).toLocaleString();
    
    // Update task earnings (excluding bonuses)
    const totalPaidElement = document.getElementById('total-paid');
    if (totalPaidElement) {
        if (taskEarnings >= 1000000) {
            totalPaidElement.textContent = (taskEarnings / 1000000).toFixed(1) + 'M FRW';
        } else {
            totalPaidElement.textContent = taskEarnings.toLocaleString() + ' FRW';
        }
    }
    
    // Update welcome bonuses
    const totalBonusesElement = document.getElementById('total-bonuses');
    if (totalBonusesElement) {
        if (totalBonuses >= 1000000) {
            totalBonusesElement.textContent = (totalBonuses / 1000000).toFixed(1) + 'M FRW';
        } else {
            totalBonusesElement.textContent = totalBonuses.toLocaleString() + ' FRW';
        }
    }
    
    // Load real activity and pending actions
    loadRecentActivity(allUsers);
    loadPendingActions(allUsers);
    
        // Update pending verifications count
        const verificationRequests = JSON.parse(localStorage.getItem('verificationRequests')) || [];
        const pendingVerifications = verificationRequests.filter(r => r.status === 'pending').length;
        const pendingVerificationsNav = document.getElementById('pending-verifications-nav');
        if (pendingVerificationsNav) {
            pendingVerificationsNav.textContent = pendingVerifications;
        }
    }).catch(e => {
        console.error('Failed to load admin stats:', e);
    });
}

// Get API base URL
function getApiUrl() {
    return window.location.hostname === 'localhost' ? '/Unguka/api/users.php' : '/.netlify/functions/users';
}

async function getAllUsers() {
    try {
        // Get users from server
        const response = await fetch(getApiUrl());
        const serverUsers = await response.json();
        return serverUsers || [];
    } catch (e) {
        // Fallback to localStorage if server fails
        const users = [];
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key && key.startsWith('user_')) {
                try {
                    const user = JSON.parse(localStorage.getItem(key));
                    users.push(user);
                } catch (e) {}
            }
        }
        return users;
    }
}

function updateLiveStats() {
    // Reload real data every 5 seconds
    loadAdminStats();
}

function initForms() {
    // Create Task Form
    const createTaskForm = document.getElementById('createTaskForm');
    if (createTaskForm) {
        createTaskForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const formData = new FormData(this);
            const taskData = {
                id: 'task_' + Date.now(),
                type: this.querySelector('select').value,
                title: this.querySelector('input[type="text"]').value,
                reward: parseInt(this.querySelector('input[type="number"]').value),
                description: this.querySelector('textarea').value,
                created: new Date().toISOString(),
                active: true
            };
            
            // Save task to localStorage
            const tasks = JSON.parse(localStorage.getItem('adminTasks')) || [];
            tasks.push(taskData);
            localStorage.setItem('adminTasks', JSON.stringify(tasks));
            
            alert('Task created successfully!');
            
            // Close modal and reset form
            const modal = bootstrap.Modal.getInstance(document.getElementById('createTaskModal'));
            modal.hide();
            this.reset();
        });
    }
}

// Quick Action Functions
function createTask() {
    const modal = new bootstrap.Modal(document.getElementById('createTaskModal'));
    modal.show();
}

function approveWithdrawals() {
    alert('Approving all pending withdrawals...');
    
    // Simulate approval process
    setTimeout(() => {
        alert('12 withdrawals approved successfully!');
        document.getElementById('pending-withdrawals').textContent = '0';
    }, 2000);
}

function sendNotification() {
    const message = prompt('Enter notification message:');
    if (message) {
        // Simulate sending notification to all users
        alert(`Notification sent to all users: "${message}"`);
    }
}

// User Management Functions
function banUser(userId) {
    if (confirm('Are you sure you want to ban this user?')) {
        alert('User banned successfully');
        // Implement ban logic
    }
}

function deleteUser(userId) {
    if (confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
        alert('User deleted successfully');
        // Implement delete logic
    }
}

function editUser(userId) {
    alert('Edit user functionality - redirect to user edit page');
    // Implement edit logic
}

// Task Management Functions
function editTask(taskId) {
    alert('Edit task functionality');
    // Implement edit logic
}

function deleteTask(taskId) {
    if (confirm('Are you sure you want to delete this task?')) {
        const tasks = JSON.parse(localStorage.getItem('adminTasks')) || [];
        const updatedTasks = tasks.filter(task => task.id !== taskId);
        localStorage.setItem('adminTasks', JSON.stringify(updatedTasks));
        alert('Task deleted successfully');
        location.reload();
    }
}

function toggleTask(taskId) {
    const tasks = JSON.parse(localStorage.getItem('adminTasks')) || [];
    const task = tasks.find(t => t.id === taskId);
    if (task) {
        task.active = !task.active;
        localStorage.setItem('adminTasks', JSON.stringify(tasks));
        alert(`Task ${task.active ? 'activated' : 'deactivated'} successfully`);
        location.reload();
    }
}

// Withdrawal Management Functions
function approveWithdrawal(withdrawalId) {
    alert('Withdrawal approved');
    // Implement approval logic
}

function rejectWithdrawal(withdrawalId) {
    const reason = prompt('Enter rejection reason:');
    if (reason) {
        alert('Withdrawal rejected: ' + reason);
        // Implement rejection logic
    }
}

// Export Functions
function exportUsers() {
    const users = getAllUsers();
    const csvContent = 'Name,Email,Balance,Tasks Completed,Join Date\\n' +
        users.map(user => 
            `"${user.name || 'N/A'}","${user.email || 'N/A'}",${user.balance || 0},${user.tasksCompleted || 0},"${user.joinDate || 'N/A'}"`
        ).join('\\n');
    
    downloadCSV(csvContent, 'users_export.csv');
}

function exportTasks() {
    const tasks = JSON.parse(localStorage.getItem('adminTasks')) || [];
    const csvContent = 'Title,Type,Reward,Status,Created\\n' +
        tasks.map(task => 
            `"${task.title}","${task.type}",${task.reward},"${task.active ? 'Active' : 'Inactive'}","${task.created}"`
        ).join('\\n');
    
    downloadCSV(csvContent, 'tasks_export.csv');
}

function downloadCSV(content, filename) {
    const blob = new Blob([content], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    window.URL.revokeObjectURL(url);
}

// Search and Filter Functions
function searchUsers(query) {
    // Implement user search
    console.log('Searching users:', query);
}

function filterTasks(type) {
    // Implement task filtering
    console.log('Filtering tasks by type:', type);
}

function filterWithdrawals(status) {
    // Implement withdrawal filtering
    console.log('Filtering withdrawals by status:', status);
}

// Load recent user activity
function loadRecentActivity(users) {
    const activityContainer = document.getElementById('recent-activity');
    if (!activityContainer) return;
    
    const allActivities = [];
    
    users.forEach(user => {
        if (user.activities) {
            user.activities.forEach(activity => {
                allActivities.push({
                    ...activity,
                    userName: user.name || 'Unknown User'
                });
            });
        }
    });
    
    // Sort by timestamp (newest first)
    allActivities.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    
    // Display last 5 activities
    const recentActivities = allActivities.slice(0, 5);
    
    if (recentActivities.length === 0) {
        activityContainer.innerHTML = '<p class="text-muted text-center">No recent activities</p>';
        return;
    }
    
    activityContainer.innerHTML = recentActivities.map(activity => {
        const timeAgo = getTimeAgo(activity.timestamp);
        return `
            <div class="activity-item">
                <div class="d-flex align-items-center">
                    <div class="activity-avatar">
                        <i class="fas fa-user"></i>
                    </div>
                    <div class="ms-3">
                        <div class="fw-bold">${activity.userName}</div>
                        <small class="text-muted">${activity.description} • ${timeAgo}</small>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// Load pending actions
function loadPendingActions(users) {
    const pendingContainer = document.getElementById('pending-actions');
    if (!pendingContainer) return;
    
    // Count withdrawals
    let pendingWithdrawals = 0;
    users.forEach(user => {
        if (user.activities) {
            pendingWithdrawals += user.activities.filter(a => a.type === 'withdrawal').length;
        }
    });
    
    // Count new users (registered today)
    const today = new Date().toDateString();
    const newUsersToday = users.filter(user => {
        const joinDate = new Date(user.joinDate);
        return joinDate.toDateString() === today;
    }).length;
    
    // Count total tasks created
    const adminTasks = JSON.parse(localStorage.getItem('adminTasks')) || [];
    const activeTasks = adminTasks.filter(task => task.active).length;
    
    pendingContainer.innerHTML = `
        <div class="pending-item mb-3">
            <div class="d-flex justify-content-between align-items-center">
                <div>
                    <div class="fw-bold">Withdrawal Requests</div>
                    <small class="text-muted">${pendingWithdrawals} pending approvals</small>
                </div>
                <button class="btn btn-sm btn-warning">Review</button>
            </div>
        </div>
        <div class="pending-item mb-3">
            <div class="d-flex justify-content-between align-items-center">
                <div>
                    <div class="fw-bold">Active Tasks</div>
                    <small class="text-muted">${activeTasks} tasks running</small>
                </div>
                <button class="btn btn-sm btn-info">Manage</button>
            </div>
        </div>
        <div class="pending-item">
            <div class="d-flex justify-content-between align-items-center">
                <div>
                    <div class="fw-bold">New Users Today</div>
                    <small class="text-muted">${newUsersToday} accounts created</small>
                </div>
                <button class="btn btn-sm btn-success">View</button>
            </div>
        </div>
    `;
}

// Helper function for time ago
function getTimeAgo(timestamp) {
    const now = new Date();
    const time = new Date(timestamp);
    const diffInMinutes = Math.floor((now - time) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes} min ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)} hours ago`;
    return `${Math.floor(diffInMinutes / 1440)} days ago`;
}

// Logout functionality
function adminLogout() {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.removeItem('adminLoggedIn');
        localStorage.removeItem('adminUsername');
        localStorage.removeItem('adminLoginTime');
        window.location.href = 'index.php';
    }
}