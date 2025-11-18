// Dashboard functionality with Supabase
const SUPABASE_URL = 'https://qtoipbrtxcstemlmyebr.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InF0b2lwYnJ0eGNzdGVtbG15ZWJyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM0Mzk3ODEsImV4cCI6MjA3OTAxNTc4MX0.HuUUgsOvfoEI3PHE6h87aVbf5X_KqGrXoErMGy1IjYM';

document.addEventListener('DOMContentLoaded', function() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (!currentUser) {
        window.location.href = '../auth/login.html';
        return;
    }
    
    // Load Supabase if not loaded
    if (!window.supabase) {
        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
        script.onload = () => {
            window.supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
            initDashboard(currentUser);
        };
        document.head.appendChild(script);
    } else {
        initDashboard(currentUser);
    }
});

function initDashboard(user) {
    // Update user info and stats
    updateUserData(user);
    
    // Initialize counters with real data
    initCountersWithRealData(user);
    
    // Load user activities
    loadUserActivities(user);
    
    // Load notifications
    loadNotifications(user);
    
    // Start live features
    startLiveFeatures();
    
    // Initialize withdrawal form
    initWithdrawForm();
}

// Sync user data from server
function syncUserFromServer(emailOrId) {
    return fetch(getApiUrl())
        .then(response => response.json())
        .then(serverUsers => {
            return serverUsers.find(user => 
                user.email === emailOrId || user.id === emailOrId
            );
        });
}

// Update user data throughout dashboard
function updateUserData(user) {
    document.getElementById('user-name').textContent = user.name;
    document.getElementById('welcome-name').textContent = user.name;
    document.getElementById('dropdown-user-name').textContent = user.name;
    document.getElementById('user-email').textContent = user.email || user.name.toLowerCase().replace(' ', '.') + '@example.com';
    
    // Update balance displays
    const balanceElements = document.querySelectorAll('#user-balance, .withdraw-balance h4, #dropdown-balance');
    balanceElements.forEach(el => {
        if (el.id === 'dropdown-balance') {
            el.textContent = user.balance.toLocaleString() + ' FRW';
        } else {
            el.textContent = user.balance.toLocaleString() + ' FRW';
        }
    });
    
    // Update withdrawal form max value
    const withdrawInput = document.querySelector('#withdrawForm input[type="number"]');
    if (withdrawInput) {
        withdrawInput.max = user.balance;
    }
    
    // Start real-time updates
    startRealTimeUpdates();
}

// Real-time updates for header
function startRealTimeUpdates() {
    // Update current time
    function updateTime() {
        const now = new Date();
        const timeString = now.toLocaleTimeString('en-US', { 
            hour12: false, 
            hour: '2-digit', 
            minute: '2-digit' 
        });
        const timeElement = document.getElementById('current-time');
        if (timeElement) {
            timeElement.textContent = timeString;
        }
    }
    
    // Update online users count
    function updateOnlineUsers() {
        const elements = document.querySelectorAll('#online-users-nav, #online-count');
        elements.forEach(el => {
            const current = parseInt(el.textContent.replace(',', ''));
            const change = Math.floor(Math.random() * 10) - 5;
            const newCount = Math.max(2800, current + change);
            el.textContent = newCount.toLocaleString();
        });
    }
    
    // Initial updates
    updateTime();
    
    // Set intervals
    setInterval(updateTime, 1000);
    setInterval(updateOnlineUsers, 5000);
}

// Counter animation with real data
function initCountersWithRealData(user) {
    console.log('User data:', user); // Debug log
    
    // Update balance counter
    const balanceCounter = document.querySelector('.balance-counter');
    if (balanceCounter) {
        const balance = Number(user.balance) || 0;
        animateCounter(balanceCounter, balance);
    }
    
    // Update today earnings counter
    const todayCounter = document.querySelector('.today-earnings-counter');
    if (todayCounter) {
        const todayEarnings = Number(user.todayEarnings) || 0;
        animateCounter(todayCounter, todayEarnings);
    }
    
    // Update tasks counter
    const tasksCounter = document.querySelector('.tasks-counter');
    if (tasksCounter) {
        const tasksCompleted = Number(user.tasksCompleted) || 0;
        animateCounter(tasksCounter, tasksCompleted);
    }
    
    // Update referrals counter
    const referralsCounter = document.querySelector('.referrals-counter');
    if (referralsCounter) {
        const referrals = Number(user.referrals) || 0;
        animateCounter(referralsCounter, referrals);
    }
}

function animateCounter(counter, target) {
    // Ensure target is a valid number
    const numTarget = Number(target) || 0;
    const increment = Math.max(1, numTarget / 50);
    let current = 0;
    
    const updateCounter = () => {
        if (current < numTarget) {
            current += increment;
            counter.textContent = Math.ceil(current).toLocaleString();
            setTimeout(updateCounter, 30);
        } else {
            counter.textContent = numTarget.toLocaleString();
        }
    };
    
    updateCounter();
}

// Live features
function startLiveFeatures() {
    // Update online users count
    setInterval(() => {
        const count = document.getElementById('online-count');
        const current = parseInt(count.textContent.replace(',', ''));
        const change = Math.floor(Math.random() * 10) - 5;
        const newCount = Math.max(2800, current + change);
        count.textContent = newCount.toLocaleString();
    }, 5000);
    
    // Add live earnings
    setInterval(addLiveEarning, 3000);
    
    // Show withdrawal notifications
    setInterval(showWithdrawalNotification, 8000);
}

// Add live earning to feed
function addLiveEarning() {
    const names = ['Mukamana Sarah', 'Niyonzima Eric', 'Uwase Grace', 'Habimana David', 'Nyiramana Alice', 'Bizimana Paul'];
    const tasks = ['Video task', 'Social media', 'Survey', 'Referral bonus'];
    const amounts = [250, 300, 450, 500, 800, 1000, 1500];
    
    const feed = document.getElementById('live-earnings-feed');
    const name = names[Math.floor(Math.random() * names.length)];
    const task = tasks[Math.floor(Math.random() * tasks.length)];
    const amount = amounts[Math.floor(Math.random() * amounts.length)];
    
    const newItem = document.createElement('div');
    newItem.className = 'live-item';
    newItem.innerHTML = `
        <strong>${name}</strong> earned <span class="text-success">+${amount} FRW</span>
        <small class="text-muted d-block">${task} • Just now</small>
    `;
    
    feed.insertBefore(newItem, feed.firstChild);
    
    // Keep only last 5 items
    while (feed.children.length > 5) {
        feed.removeChild(feed.lastChild);
    }
}

// Show withdrawal notification
function showWithdrawalNotification() {
    const names = ['Mukamana Sarah', 'Niyonzima Eric', 'Uwase Grace', 'Habimana David'];
    const amounts = [5000, 10000, 15000, 20000, 25000];
    
    const name = names[Math.floor(Math.random() * names.length)];
    const amount = amounts[Math.floor(Math.random() * amounts.length)];
    
    const notification = document.createElement('div');
    notification.className = 'withdrawal-notification';
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-money-bill-wave me-2"></i>
            <strong>${name}</strong> just withdrew <span class="text-success">${amount.toLocaleString()} FRW</span>
        </div>
    `;
    
    const container = document.getElementById('withdrawal-notifications');
    container.appendChild(notification);
    
    // Remove after 3 seconds
    setTimeout(() => {
        if (notification.parentNode) {
            notification.parentNode.removeChild(notification);
        }
    }, 3000);
}

// Task functions with real data updates
function startTask(type) {
    const taskMessages = {
        video: 'Starting video task... You will earn 250-500 FRW for watching a 30-second video.',
        social: 'Starting social task... Like and share to earn 150-300 FRW.',
        survey: 'Starting survey... Complete a 2-minute survey to earn 500-1000 FRW.'
    };
    
    alert(taskMessages[type]);
    
    // Simulate task completion
    setTimeout(() => {
        const earnings = type === 'video' ? Math.floor(Math.random() * 251) + 250 : 
                        type === 'social' ? Math.floor(Math.random() * 151) + 150 : 
                        Math.floor(Math.random() * 501) + 500;
        
        alert(`Task completed! You earned ${earnings} FRW.`);
        
        // Update user data in localStorage
        updateUserEarnings(earnings, type);
        
        // Refresh dashboard with new data
        const currentUser = JSON.parse(localStorage.getItem('currentUser'));
        updateUserData(currentUser);
        initCountersWithRealData(currentUser);
        
        // Add to activity
        addActivity(`${type.charAt(0).toUpperCase() + type.slice(1)} task completed`, `+${earnings} FRW`, 'success');
        
        // Refresh notifications
        const updatedUser = JSON.parse(localStorage.getItem('currentUser'));
        loadNotifications(updatedUser);
    }, 2000);
}

// Update user earnings in localStorage
function updateUserEarnings(amount, taskType) {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    
    currentUser.balance += amount;
    currentUser.totalEarned += amount;
    currentUser.todayEarnings += amount;
    currentUser.tasksCompleted += 1;
    currentUser.taskEarnings = (currentUser.taskEarnings || 0) + amount;
    
    // Add to activities
    if (!currentUser.activities) currentUser.activities = [];
    currentUser.activities.unshift({
        type: taskType,
        description: `${taskType.charAt(0).toUpperCase() + taskType.slice(1)} task completed`,
        amount: amount,
        timestamp: new Date().toISOString()
    });
    
    // Keep only last 10 activities
    if (currentUser.activities.length > 10) {
        currentUser.activities = currentUser.activities.slice(0, 10);
    }
    
    // Update both localStorage and server
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    localStorage.setItem('user_' + currentUser.id, JSON.stringify(currentUser));
    updateUserOnServer(currentUser);
}

// Add activity to recent activity
function addActivity(action, amount, type) {
    const activityList = document.querySelector('.activity-list');
    const iconClass = type === 'success' ? 'fas fa-plus' : 'fas fa-minus';
    const bgClass = type === 'success' ? 'bg-success' : 'bg-danger';
    
    const newActivity = document.createElement('div');
    newActivity.className = 'activity-item';
    newActivity.innerHTML = `
        <div class="activity-icon ${bgClass}">
            <i class="${iconClass}"></i>
        </div>
        <div class="activity-content">
            <p class="mb-1">${action}</p>
            <small class="text-muted">${amount} • Just now</small>
        </div>
    `;
    
    activityList.insertBefore(newActivity, activityList.firstChild);
    
    // Keep only last 5 activities
    while (activityList.children.length > 5) {
        activityList.removeChild(activityList.lastChild);
    }
}

// Quick withdraw
function quickWithdraw() {
    const modal = new bootstrap.Modal(document.getElementById('withdrawModal'));
    modal.show();
}

// Initialize withdraw form
function initWithdrawForm() {
    const form = document.getElementById('withdrawForm');
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const amount = form.querySelector('input[type="number"]').value;
        const phone = form.querySelector('input[type="tel"]').value;
        
        if (!amount || !phone) {
            alert('Please fill all fields');
            return;
        }
        
        if (parseInt(amount) < 10000) {
            alert('Minimum withdrawal amount is 10,000 FRW');
            return;
        }
        
        // Update user balance in localStorage
        const currentUser = JSON.parse(localStorage.getItem('currentUser'));
        currentUser.balance -= parseInt(amount);
        
        // Add withdrawal to activities
        if (!currentUser.activities) currentUser.activities = [];
        currentUser.activities.unshift({
            type: 'withdrawal',
            description: 'Mobile Money withdrawal',
            amount: -parseInt(amount),
            timestamp: new Date().toISOString()
        });
        
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        
        // Update server
        updateUserOnServer(currentUser);
        
        alert(`Withdrawal request sent! ${parseInt(amount).toLocaleString()} FRW will be sent to ${phone} within 5 minutes.`);
        
        // Update dashboard
        updateUserData(currentUser);
        initCountersWithRealData(currentUser);
        
        // Add to activity display
        addActivity('Withdrawal request', `-${parseInt(amount).toLocaleString()} FRW`, 'danger');
        
        // Refresh notifications
        loadNotifications(currentUser);
        
        // Close modal
        const modal = bootstrap.Modal.getInstance(document.getElementById('withdrawModal'));
        modal.hide();
        
        // Reset form
        form.reset();
    });
}

// Load user activities
function loadUserActivities(user) {
    const activityList = document.getElementById('activity-list');
    activityList.innerHTML = '';
    
    if (user.activities && user.activities.length > 0) {
        user.activities.slice(0, 5).forEach(activity => {
            const timeAgo = getTimeAgo(activity.timestamp);
            const iconClass = activity.amount > 0 ? 'fas fa-plus' : 'fas fa-minus';
            const bgClass = activity.amount > 0 ? 'bg-success' : 'bg-danger';
            const amountText = activity.amount > 0 ? `+${activity.amount} FRW` : `${activity.amount} FRW`;
            
            const activityItem = document.createElement('div');
            activityItem.className = 'activity-item';
            activityItem.innerHTML = `
                <div class="activity-icon ${bgClass}">
                    <i class="${iconClass}"></i>
                </div>
                <div class="activity-content">
                    <p class="mb-1">${activity.description}</p>
                    <small class="text-muted">${amountText} • ${timeAgo}</small>
                </div>
            `;
            
            activityList.appendChild(activityItem);
        });
    } else {
        activityList.innerHTML = '<p class="text-muted text-center">No recent activities</p>';
    }
}

// Get time ago helper
function getTimeAgo(timestamp) {
    const now = new Date();
    const time = new Date(timestamp);
    const diffInMinutes = Math.floor((now - time) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes} minutes ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)} hours ago`;
    return `${Math.floor(diffInMinutes / 1440)} days ago`;
}

// Load notifications
function loadNotifications(user) {
    const notificationList = document.getElementById('notification-list');
    const notificationCount = document.getElementById('notification-count');
    
    if (!notificationList) return;
    
    notificationList.innerHTML = '';
    
    if (user.activities && user.activities.length > 0) {
        const recentActivities = user.activities.slice(0, 5);
        
        recentActivities.forEach(activity => {
            const timeAgo = getTimeAgo(activity.timestamp);
            const iconClass = getNotificationIcon(activity.type);
            const iconColor = activity.amount > 0 ? 'text-success' : activity.type === 'withdrawal' ? 'text-primary' : 'text-warning';
            
            const notificationItem = document.createElement('li');
            notificationItem.innerHTML = `
                <a class="dropdown-item" href="#">
                    <i class="${iconClass} ${iconColor} me-2"></i>
                    <div>
                        <div class="fw-bold">${activity.description}</div>
                        <small class="text-muted">${activity.amount > 0 ? '+' : ''}${activity.amount} FRW • ${timeAgo}</small>
                    </div>
                </a>
            `;
            
            notificationList.appendChild(notificationItem);
        });
        
        // Update notification count
        if (notificationCount) {
            notificationCount.textContent = Math.min(recentActivities.length, 9);
            notificationCount.style.display = recentActivities.length > 0 ? 'block' : 'none';
        }
    } else {
        notificationList.innerHTML = '<li><div class="dropdown-item text-muted text-center">No notifications yet</div></li>';
        if (notificationCount) {
            notificationCount.style.display = 'none';
        }
    }
}

// Get notification icon based on activity type
function getNotificationIcon(type) {
    switch(type) {
        case 'video': return 'fas fa-play-circle';
        case 'social': return 'fas fa-thumbs-up';
        case 'survey': return 'fas fa-clipboard-list';
        case 'withdrawal': return 'fas fa-money-bill-wave';
        case 'bonus': return 'fas fa-gift';
        default: return 'fas fa-plus-circle';
    }
}



// Logout function
function logout() {
    // Only remove session data, keep user account data
    localStorage.removeItem('currentUser');
    localStorage.removeItem('unguka_logged_in');
    localStorage.removeItem('unguka_remember');
    window.location.href = '../index.html';
}