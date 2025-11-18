// API Configuration
const API_BASE = window.location.hostname === 'localhost' ? 'http://localhost:3000' : 'https://your-backend-url-here.railway.app';

// Global state
let currentUser = null;
let authToken = localStorage.getItem('authToken');

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    if (authToken) {
        loadUserProfile();
    } else {
        showAuth();
    }
    
    setupEventListeners();
});

// Event Listeners
function setupEventListeners() {
    // Auth forms
    document.getElementById('login-form').addEventListener('submit', handleLogin);
    document.getElementById('register-form').addEventListener('submit', handleRegister);
    document.getElementById('admin-login-form').addEventListener('submit', handleAdminLogin);
    document.getElementById('withdrawal-form').addEventListener('submit', handleWithdrawal);
}

// Page Navigation
function showPage(pageId) {
    document.querySelectorAll('.page').forEach(page => page.classList.remove('active'));
    document.getElementById(pageId).classList.add('active');
}

function showContent(contentId) {
    document.querySelectorAll('.content').forEach(content => content.classList.remove('active'));
    document.getElementById(contentId).classList.add('active');
}

function showAuth() {
    showPage('auth-page');
}

function showDashboard() {
    showPage('dashboard-page');
    showContent('dashboard-content');
    loadUserProfile();
}

function showTasks() {
    showContent('tasks-content');
    loadTasks();
}

function showWithdraw() {
    showContent('withdraw-content');
}

function showAdmin() {
    showPage('admin-page');
}

// Auth Tab Management
function showLogin() {
    document.getElementById('login-form').classList.remove('hidden');
    document.getElementById('register-form').classList.add('hidden');
    document.querySelectorAll('.tab-btn')[0].classList.add('active');
    document.querySelectorAll('.tab-btn')[1].classList.remove('active');
}

function showRegister() {
    document.getElementById('login-form').classList.add('hidden');
    document.getElementById('register-form').classList.remove('hidden');
    document.querySelectorAll('.tab-btn')[0].classList.remove('active');
    document.querySelectorAll('.tab-btn')[1].classList.add('active');
}

// API Functions
async function apiCall(endpoint, options = {}) {
    const url = `${API_BASE}/api${endpoint}`;
    const config = {
        headers: {
            'Content-Type': 'application/json',
            ...(authToken && { 'Authorization': `Bearer ${authToken}` })
        },
        ...options
    };
    
    try {
        const response = await fetch(url, config);
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.error || 'Something went wrong');
        }
        
        return data;
    } catch (error) {
        alert(error.message);
        throw error;
    }
}

// Auth Handlers
async function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    
    try {
        const data = await apiCall('/login', {
            method: 'POST',
            body: JSON.stringify({ email })
        });
        
        authToken = data.token;
        localStorage.setItem('authToken', authToken);
        currentUser = data.user;
        showDashboard();
    } catch (error) {
        console.error('Login failed:', error);
    }
}

async function handleRegister(e) {
    e.preventDefault();
    const name = document.getElementById('register-name').value;
    const email = document.getElementById('register-email').value;
    const phone = document.getElementById('register-phone').value;
    const referralCode = document.getElementById('register-referral').value;
    
    try {
        const data = await apiCall('/register', {
            method: 'POST',
            body: JSON.stringify({ name, email, phone, referralCode })
        });
        
        authToken = data.token;
        localStorage.setItem('authToken', authToken);
        currentUser = data.user;
        showDashboard();
    } catch (error) {
        console.error('Registration failed:', error);
    }
}

async function handleAdminLogin(e) {
    e.preventDefault();
    const username = document.getElementById('admin-username').value;
    const password = document.getElementById('admin-password').value;
    
    try {
        const data = await apiCall('/admin/login', {
            method: 'POST',
            body: JSON.stringify({ username, password })
        });
        
        authToken = data.token;
        localStorage.setItem('authToken', authToken);
        alert('Admin login successful!');
    } catch (error) {
        console.error('Admin login failed:', error);
    }
}

// User Profile
async function loadUserProfile() {
    try {
        const user = await apiCall('/profile');
        currentUser = user;
        updateUserDisplay();
    } catch (error) {
        logout();
    }
}

function updateUserDisplay() {
    if (!currentUser) return;
    
    document.getElementById('user-balance').textContent = `${currentUser.balance.toLocaleString()} FRW`;
    document.getElementById('user-earned').textContent = `${currentUser.total_earned.toLocaleString()} FRW`;
    document.getElementById('user-tasks').textContent = currentUser.tasks_completed;
    document.getElementById('user-referrals').textContent = currentUser.referrals;
    document.getElementById('referral-code').textContent = currentUser.referral_code;
}

// Tasks
async function loadTasks() {
    try {
        const tasks = await apiCall('/tasks');
        displayTasks(tasks);
    } catch (error) {
        console.error('Failed to load tasks:', error);
    }
}

function displayTasks(tasks) {
    const tasksContainer = document.getElementById('tasks-list');
    tasksContainer.innerHTML = '';
    
    tasks.forEach(task => {
        const taskCard = document.createElement('div');
        taskCard.className = 'task-card';
        taskCard.innerHTML = `
            <h3>${task.title}</h3>
            <p>${task.description}</p>
            <div class="task-reward">+${task.reward} FRW</div>
            <button onclick="completeTask('${task.id}')">Complete Task</button>
        `;
        tasksContainer.appendChild(taskCard);
    });
}

async function completeTask(taskId) {
    try {
        const result = await apiCall(`/tasks/${taskId}/complete`, {
            method: 'POST'
        });
        
        alert(`Task completed! You earned ${result.reward} FRW`);
        loadUserProfile();
        loadTasks();
    } catch (error) {
        console.error('Failed to complete task:', error);
    }
}

// Withdrawal
async function handleWithdrawal(e) {
    e.preventDefault();
    const amount = parseInt(document.getElementById('withdraw-amount').value);
    const phoneNumber = document.getElementById('withdraw-phone').value;
    
    try {
        await apiCall('/withdraw', {
            method: 'POST',
            body: JSON.stringify({ amount, phoneNumber })
        });
        
        alert('Withdrawal request submitted successfully!');
        document.getElementById('withdrawal-form').reset();
        loadUserProfile();
    } catch (error) {
        console.error('Withdrawal failed:', error);
    }
}

// Utility Functions
function copyReferralCode() {
    const referralCode = document.getElementById('referral-code').textContent;
    navigator.clipboard.writeText(referralCode).then(() => {
        alert('Referral code copied to clipboard!');
    });
}

function logout() {
    localStorage.removeItem('authToken');
    authToken = null;
    currentUser = null;
    showAuth();
}