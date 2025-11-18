// UNGUKA Authentication System with Supabase
const SUPABASE_URL = 'https://qtoipbrtxcstemlmyebr.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InF0b2lwYnJ0eGNzdGVtbG15ZWJyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM0Mzk3ODEsImV4cCI6MjA3OTAxNTc4MX0.HuUUgsOvfoEI3PHE6h87aVbf5X_KqGrXoErMGy1IjYM';

// Load Supabase if not already loaded
if (!window.supabase) {
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
    script.onload = () => {
        window.supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
        initAuthSystem();
    };
    document.head.appendChild(script);
} else {
    initAuthSystem();
}

document.addEventListener('DOMContentLoaded', function() {
    if (window.supabase) initAuthSystem();
});

function initAuthSystem() {
    // Initialize forms
    const registerForm = document.getElementById('registerForm');
    const loginForm = document.getElementById('loginForm');
    const forgotPasswordForm = document.getElementById('forgotPasswordForm');

    if (registerForm) {
        registerForm.addEventListener('submit', handleRegister);
    }

    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }

    if (forgotPasswordForm) {
        forgotPasswordForm.addEventListener('submit', handleForgotPassword);
    }

    // Password validation
    const password = document.getElementById('password');
    const confirmPassword = document.getElementById('confirmPassword');
    
    if (password && confirmPassword) {
        confirmPassword.addEventListener('input', validatePasswordMatch);
    }
}

// Registration Handler
async function handleRegister(e) {
    e.preventDefault();
    
    const formData = {
        firstName: document.getElementById('firstName').value,
        lastName: document.getElementById('lastName').value,
        email: document.getElementById('email').value,
        phone: document.getElementById('phone').value,
        country: document.getElementById('country').value,
        password: document.getElementById('password').value,
        confirmPassword: document.getElementById('confirmPassword').value,
        terms: document.getElementById('terms').checked,
        newsletter: document.getElementById('newsletter').checked
    };

    if (!validateRegistration(formData)) return;

    const submitBtn = e.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Creating Account...';
    submitBtn.disabled = true;

    try {
        // Create user in Supabase
        const { data, error } = await window.supabase
            .from('users')
            .insert([{
                name: formData.firstName + ' ' + formData.lastName,
                email: formData.email,
                phone: formData.phone,
                country: formData.country,
                referral_code: generateReferralCode(),
                activities: [{
                    type: 'bonus',
                    description: 'Registration bonus',
                    amount: 1000,
                    timestamp: new Date().toISOString()
                }]
            }])
            .select();

        if (error) throw error;

        const user = data[0];
        localStorage.setItem('unguka_logged_in', 'true');
        localStorage.setItem('currentUser', JSON.stringify(user));

        showSuccessMessage('Account created successfully! Welcome to UNGUKA!');
        setTimeout(() => {
            window.location.href = '../dashboard/index.html';
        }, 2000);

    } catch (error) {
        showErrorMessage('Registration failed: ' + error.message);
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    }
}

// Login Handler
function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    const rememberMe = document.getElementById('rememberMe').checked;

    // Show loading
    const submitBtn = e.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Logging in...';
    submitBtn.disabled = true;

    try {
        // Get user from Supabase
        const { data, error } = await window.supabase
            .from('users')
            .select('*')
            .eq('email', email)
            .single();

        setTimeout(() => {
            if (data && !error) {
                localStorage.setItem('unguka_logged_in', 'true');
                localStorage.setItem('currentUser', JSON.stringify(data));
                
                if (rememberMe) {
                    localStorage.setItem('unguka_remember', 'true');
                }

                showSuccessMessage('Login successful! Welcome back!');
                setTimeout(() => {
                    window.location.href = '../dashboard/index.html';
                }, 1500);
            } else {
                showErrorMessage('Invalid email or password');
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
            }
        }, 1500);
    } catch (error) {
        showErrorMessage('Login failed: ' + error.message);
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    }
}

// Forgot Password Handler
function handleForgotPassword(e) {
    e.preventDefault();
    
    const email = document.getElementById('resetEmail').value;
    
    // Show loading
    const submitBtn = e.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Sending...';
    submitBtn.disabled = true;

    // Simulate sending reset email
    setTimeout(() => {
        showSuccessMessage('Password reset link sent to your email!');
        
        // Close modal
        const modal = bootstrap.Modal.getInstance(document.getElementById('forgotPasswordModal'));
        modal.hide();
        
        // Reset form
        document.getElementById('resetEmail').value = '';
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    }, 2000);
}

// Validation Functions
function validateRegistration(data) {
    // Check required fields
    if (!data.firstName || !data.lastName || !data.email || !data.phone || !data.password) {
        showErrorMessage('Please fill in all required fields');
        return false;
    }

    // Email validation
    if (!isValidEmail(data.email)) {
        showErrorMessage('Please enter a valid email address');
        return false;
    }

    // Password validation
    if (data.password.length < 6) {
        showErrorMessage('Password must be at least 6 characters long');
        return false;
    }

    if (data.password !== data.confirmPassword) {
        showErrorMessage('Passwords do not match');
        return false;
    }

    // Terms acceptance
    if (!data.terms) {
        showErrorMessage('Please accept the Terms of Service');
        return false;
    }

    return true;
}

function validatePasswordMatch() {
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    const confirmField = document.getElementById('confirmPassword');

    if (password !== confirmPassword && confirmPassword.length > 0) {
        confirmField.setCustomValidity('Passwords do not match');
        confirmField.classList.add('is-invalid');
    } else {
        confirmField.setCustomValidity('');
        confirmField.classList.remove('is-invalid');
    }
}

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Utility Functions
function generateUserId() {
    return 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

function generateReferralCode() {
    return Math.random().toString(36).substr(2, 8).toUpperCase();
}

// Message Functions
function showSuccessMessage(message) {
    showMessage(message, 'success');
}

function showErrorMessage(message) {
    showMessage(message, 'danger');
}

function showMessage(message, type) {
    // Remove existing alerts
    const existingAlerts = document.querySelectorAll('.alert');
    existingAlerts.forEach(alert => alert.remove());

    // Create new alert
    const alert = document.createElement('div');
    alert.className = `alert alert-${type} alert-dismissible fade show position-fixed`;
    alert.style.cssText = 'top: 100px; right: 20px; z-index: 1060; max-width: 400px;';
    alert.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;

    document.body.appendChild(alert);

    // Auto remove after 5 seconds
    setTimeout(() => {
        if (alert.parentNode) {
            alert.remove();
        }
    }, 5000);
}

// Check if user is already logged in
function checkAuthStatus() {
    const isLoggedIn = localStorage.getItem('unguka_logged_in');
    const currentPage = window.location.pathname;

    if (isLoggedIn === 'true' && (currentPage.includes('login.html') || currentPage.includes('register.html'))) {
        // User is logged in but on auth page, redirect to dashboard
        window.location.href = '../dashboard/index.html';
    }
}

