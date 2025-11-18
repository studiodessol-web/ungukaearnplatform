// UNGUKA Enhanced Landing Page JavaScript

document.addEventListener('DOMContentLoaded', function() {
    // Initialize all features
    initScrollAnimations();
    initSmoothScrolling();
    initNavbarEffects();
    initCounterAnimations();
    initTypingEffect();
    initLiveFeatures();
    initWithdrawalNotifications();
    initMobileOptimizations();
    initProgressAnimations();
    addScrollToTop();
    
    // Load initial live earnings
    setTimeout(() => {
        initLiveEarnings();
    }, 1000);
});

// Smooth scrolling for navigation links
function initSmoothScrolling() {
    const links = document.querySelectorAll('a[href^="#"]');
    
    links.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            const targetId = this.getAttribute('href');
            const targetSection = document.querySelector(targetId);
            
            if (targetSection) {
                const offsetTop = targetSection.offsetTop - 80;
                
                window.scrollTo({
                    top: offsetTop,
                    behavior: 'smooth'
                });
            }
        });
    });
}

// Navbar effects on scroll
function initNavbarEffects() {
    const navbar = document.querySelector('.navbar');
    
    window.addEventListener('scroll', function() {
        if (window.scrollY > 50) {
            navbar.style.background = 'rgba(13, 110, 253, 0.98)';
            navbar.style.backdropFilter = 'blur(15px)';
        } else {
            navbar.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
            navbar.style.backdropFilter = 'blur(10px)';
        }
    });
}

// Scroll animations for elements
function initScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, observerOptions);
    
    const animateElements = document.querySelectorAll('.earning-card, .step-card, .testimonial-card');
    animateElements.forEach(el => {
        el.classList.add('fade-in');
        observer.observe(el);
    });
}

// Enhanced counter animations
function initCounterAnimations() {
    const counters = document.querySelectorAll('.counter');
    
    const observerOptions = {
        threshold: 0.3,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const counterObserver = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateCounter(entry.target);
                counterObserver.unobserve(entry.target);
            }
        });
    }, observerOptions);
    
    counters.forEach(counter => {
        counterObserver.observe(counter);
    });
    
    function animateCounter(element) {
        const target = parseFloat(element.dataset.target);
        const duration = 2000;
        const steps = 60;
        const increment = target / steps;
        let current = 0;
        
        const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
                current = target;
                clearInterval(timer);
            }
            
            if (element.textContent.includes('FRW')) {
                element.textContent = Math.floor(current).toLocaleString() + ' FRW';
            } else if (target >= 1000) {
                element.textContent = Math.floor(current).toLocaleString();
            } else {
                element.textContent = Math.floor(current);
            }
        }, duration / steps);
    }
}

// Enhanced typing effect
function initTypingEffect() {
    const typingElement = document.querySelector('.typing-text');
    if (!typingElement) return;
    
    const words = ['Money', 'Income', 'Cash', 'Rewards', 'Profits'];
    let wordIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    
    function typeEffect() {
        const currentWord = words[wordIndex];
        
        if (isDeleting) {
            typingElement.textContent = currentWord.substring(0, charIndex - 1);
            charIndex--;
        } else {
            typingElement.textContent = currentWord.substring(0, charIndex + 1);
            charIndex++;
        }
        
        let typeSpeed = isDeleting ? 50 : 100;
        
        if (!isDeleting && charIndex === currentWord.length) {
            typeSpeed = 2000;
            isDeleting = true;
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            wordIndex = (wordIndex + 1) % words.length;
            typeSpeed = 500;
        }
        
        setTimeout(typeEffect, typeSpeed);
    }
    
    setTimeout(typeEffect, 1000);
}

// Live features initialization
function initLiveFeatures() {
    updateOnlineUsers();
    setInterval(updateOnlineUsers, 30000);
    
    initEarningsTicker();
    animateProgressBars();
}

function updateOnlineUsers() {
    const onlineElement = document.getElementById('online-users');
    if (onlineElement) {
        const baseCount = 2800;
        const variation = Math.floor(Math.random() * 100);
        const newCount = baseCount + variation;
        
        animateNumberChange(onlineElement, parseInt(onlineElement.textContent.replace(',', '')), newCount);
    }
}

function animateNumberChange(element, from, to) {
    const duration = 1000;
    const steps = 20;
    const increment = (to - from) / steps;
    let current = from;
    
    const timer = setInterval(() => {
        current += increment;
        if ((increment > 0 && current >= to) || (increment < 0 && current <= to)) {
            current = to;
            clearInterval(timer);
        }
        element.textContent = Math.floor(current).toLocaleString();
    }, duration / steps);
}

// Earnings ticker
function initEarningsTicker() {
    const ticker = document.getElementById('earnings-ticker');
    if (!ticker) return;
    
    // Create multiple sets of data for continuous scrolling
    const earningsData = [];
    for (let i = 0; i < 3; i++) {
        earningsData.push(...generateEarningsData());
    }
    
    earningsData.forEach((earning, index) => {
        const item = document.createElement('span');
        item.className = 'ticker-item';
        item.innerHTML = `
            <i class="fas fa-user-circle me-2"></i>
            <strong>${earning.user}</strong> earned <strong class="text-warning">${earning.amount} FRW</strong> 
            from ${earning.method}
        `;
        ticker.appendChild(item);
    });
}

function generateEarningsData() {
    const users = [
        'Marie K.', 'Jean P.', 'Grace M.', 'Paul R.', 'Alice N.', 'David M.', 'Sarah U.', 'Eric H.',
        'Lisa B.', 'Mike T.', 'Anna S.', 'Chris L.', 'Emma W.', 'Tom A.', 'Kate T.', 'Ryan L.',
        'Sophie C.', 'Mark W.', 'John D.', 'Mary K.', 'Peter N.', 'Jane M.', 'Alex R.', 'Nina P.'
    ];
    const methods = [
        'watching videos', 'social media tasks', 'referral bonuses', 'daily check-in', 
        'completing surveys', 'sharing content', 'commenting on posts', 'video engagement'
    ];
    const amounts = [
        '1,250', '2,875', '3,150', '4,450', '5,800', '1,625', '3,700', '2,900',
        '4,200', '3,600', '2,750', '5,450', '1,800', '4,900', '3,350', '2,650'
    ];
    
    return Array.from({length: 15}, (_, i) => ({
        user: users[Math.floor(Math.random() * users.length)],
        amount: amounts[Math.floor(Math.random() * amounts.length)],
        method: methods[Math.floor(Math.random() * methods.length)]
    }));
}

// Withdrawal notifications
function initWithdrawalNotifications() {
    const container = document.getElementById('withdrawal-notifications');
    if (!container) return;
    
    // Show first notification after 2 seconds, then every 4-7 seconds
    setTimeout(() => {
        showWithdrawalNotification();
        setInterval(showWithdrawalNotification, Math.random() * 3000 + 4000);
    }, 2000);
}

function showWithdrawalNotification() {
    const container = document.getElementById('withdrawal-notifications');
    if (!container) return;
    
    const notifications = [
        { user: 'Marie Uwimana', amount: '23,750', action: 'earned from videos', avatar: 'Marie+U' },
        { user: 'Jean Baptiste', amount: '62,900', action: 'withdrew via Mobile Money', avatar: 'Jean+B' },
        { user: 'Grace Mukamana', amount: '44,650', action: 'earned from referrals', avatar: 'Grace+M' },
        { user: 'Paul Nkurunziza', amount: '78,350', action: 'withdrew via PayPal', avatar: 'Paul+N' },
        { user: 'Alice Nyirahabimana', amount: '36,600', action: 'earned from social tasks', avatar: 'Alice+N' },
        { user: 'David Mugisha', amount: '45,200', action: 'earned from surveys', avatar: 'David+M' },
        { user: 'Sarah Uwase', amount: '52,800', action: 'withdrew via Bank Transfer', avatar: 'Sarah+U' },
        { user: 'Eric Habimana', amount: '38,900', action: 'earned from daily bonus', avatar: 'Eric+H' }
    ];
    
    const notification = notifications[Math.floor(Math.random() * notifications.length)];
    
    const notificationEl = document.createElement('div');
    notificationEl.className = 'withdrawal-notification';
    notificationEl.innerHTML = `
        <img src="https://ui-avatars.com/api/?name=${encodeURIComponent(notification.avatar)}&background=198754&color=fff&size=40" 
             alt="${notification.user}" class="notification-avatar">
        <div class="notification-content">
            <div class="notification-name">${notification.user}</div>
            <div class="notification-action">${notification.action}</div>
            <div class="notification-amount">${notification.amount} FRW</div>
        </div>
        <div class="notification-icon">
            <i class="fas fa-coins"></i>
        </div>
    `;
    
    container.appendChild(notificationEl);
    
    // Remove notification after 3 seconds
    setTimeout(() => {
        notificationEl.style.animation = 'slideOutRight 0.4s ease-in';
        setTimeout(() => {
            if (notificationEl.parentNode) {
                notificationEl.parentNode.removeChild(notificationEl);
            }
        }, 400);
    }, 3000);
    
    // Limit to 2 notifications max
    const notifications_list = container.querySelectorAll('.withdrawal-notification');
    if (notifications_list.length > 2) {
        const oldNotification = notifications_list[0];
        oldNotification.style.animation = 'slideOutRight 0.3s ease-in';
        setTimeout(() => {
            if (oldNotification.parentNode) {
                oldNotification.parentNode.removeChild(oldNotification);
            }
        }, 300);
    }
}

// Live earnings section
function initLiveEarnings() {
    // Load initial earnings immediately
    setTimeout(() => {
        loadLiveEarnings();
    }, 500);
}

function loadLiveEarnings() {
    const container = document.getElementById('live-earnings-container');
    if (!container) return;
    
    const earningsData = generateLiveEarningsData();
    
    earningsData.forEach((earning, index) => {
        const col = document.createElement('div');
        col.className = 'col-md-6 col-lg-4';
        col.innerHTML = `
            <div class="earning-item fade-in" style="--stagger-delay: ${index}">
                <div class="earning-user">
                    <img src="https://ui-avatars.com/api/?name=${encodeURIComponent(earning.user)}&background=${earning.color}&color=fff" 
                         alt="${earning.user}" class="earning-avatar">
                    <div class="earning-details">
                        <strong>${earning.user}</strong>
                        <div class="earning-method">${earning.method}</div>
                    </div>
                    <div class="earning-amount">+${earning.amount} FRW</div>
                </div>
                <div class="earning-time">
                    <i class="fas fa-clock me-1"></i>${earning.time}
                </div>
            </div>
        `;
        container.appendChild(col);
    });
    
    setTimeout(() => {
        container.querySelectorAll('.fade-in').forEach(el => {
            el.classList.add('visible');
        });
    }, 100);
}

function generateLiveEarningsData() {
    const users = [
        'John Doe', 'Sarah Smith', 'Mike Johnson', 'Lisa Brown', 'David Wilson',
        'Emma Davis', 'Chris Miller', 'Anna Garcia', 'Tom Anderson', 'Kate Taylor',
        'Paul Martinez', 'Grace Lee', 'Mark White', 'Sophie Clark', 'Ryan Lewis'
    ];
    
    const methods = [
        'Watched 5 videos', 'Completed survey', 'Social media tasks', 'Referral bonus',
        'Daily check-in', 'Video engagement', 'Comment tasks', 'Share rewards'
    ];
    
    const amounts = [
        '1,250', '2,875', '6,150', '4,450', '7,800', '1,625', '3,700', '5,900',
        '2,300', '4,600', '3,375', '6,725', '1,400', '5,450', '2,650'
    ];
    
    const times = [
        '2 minutes ago', '5 minutes ago', '8 minutes ago', '12 minutes ago',
        '15 minutes ago', '18 minutes ago', '22 minutes ago', '25 minutes ago'
    ];
    
    const colors = ['0d6efd', '198754', 'dc3545', 'ffc107', '6f42c1', '20c997', 'fd7e14'];
    
    return Array.from({length: 6}, (_, i) => ({
        user: users[Math.floor(Math.random() * users.length)],
        method: methods[Math.floor(Math.random() * methods.length)],
        amount: amounts[Math.floor(Math.random() * amounts.length)],
        time: times[Math.floor(Math.random() * times.length)],
        color: colors[Math.floor(Math.random() * colors.length)]
    }));
}

function loadMoreEarnings() {
    const container = document.getElementById('live-earnings-container');
    
    const button = event.target;
    const originalText = button.innerHTML;
    button.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Loading...';
    button.disabled = true;
    
    setTimeout(() => {
        const newEarnings = generateLiveEarningsData();
        
        newEarnings.forEach((earning, index) => {
            const col = document.createElement('div');
            col.className = 'col-md-6 col-lg-4';
            col.innerHTML = `
                <div class="earning-item fade-in" style="--stagger-delay: ${index}">
                    <div class="earning-user">
                        <img src="https://ui-avatars.com/api/?name=${encodeURIComponent(earning.user)}&background=${earning.color}&color=fff" 
                             alt="${earning.user}" class="earning-avatar">
                        <div class="earning-details">
                            <strong>${earning.user}</strong>
                            <div class="earning-method">${earning.method}</div>
                        </div>
                        <div class="earning-amount">+${earning.amount} FRW</div>
                    </div>
                    <div class="earning-time">
                        <i class="fas fa-clock me-1"></i>${earning.time}
                    </div>
                </div>
            `;
            container.appendChild(col);
        });
        
        setTimeout(() => {
            container.querySelectorAll('.fade-in:not(.visible)').forEach(el => {
                el.classList.add('visible');
            });
        }, 100);
        
        button.innerHTML = originalText;
        button.disabled = false;
    }, 1500);
}

// Mobile optimizations
function initMobileOptimizations() {
    if ('ontouchstart' in window) {
        document.body.classList.add('touch-device');
        
        document.querySelectorAll('.btn, .card').forEach(element => {
            element.addEventListener('touchstart', function() {
                this.style.transform = 'scale(0.98)';
            });
            
            element.addEventListener('touchend', function() {
                this.style.transform = '';
            });
        });
    }
    
    const viewport = document.querySelector('meta[name="viewport"]');
    if (viewport && window.innerWidth <= 768) {
        viewport.setAttribute('content', 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no');
    }
}

// Progress bar animations
function initProgressAnimations() {
    const progressBars = document.querySelectorAll('.progress-bar');
    
    const progressObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const progressBar = entry.target;
                const width = progressBar.style.width;
                progressBar.style.width = '0%';
                
                setTimeout(() => {
                    progressBar.style.transition = 'width 2s ease-in-out';
                    progressBar.style.width = width;
                }, 100);
                
                progressObserver.unobserve(progressBar);
            }
        });
    });
    
    progressBars.forEach(bar => progressObserver.observe(bar));
}

// Enhanced scroll-to-top button
function addScrollToTop() {
    const scrollBtn = document.createElement('button');
    scrollBtn.className = 'scroll-to-top';
    scrollBtn.innerHTML = '<i class="fas fa-arrow-up"></i>';
    scrollBtn.setAttribute('aria-label', 'Scroll to top');
    
    scrollBtn.addEventListener('click', function() {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
    
    let scrollTimeout;
    window.addEventListener('scroll', function() {
        clearTimeout(scrollTimeout);
        scrollTimeout = setTimeout(() => {
            if (window.scrollY > 300) {
                scrollBtn.classList.add('visible');
            } else {
                scrollBtn.classList.remove('visible');
            }
        }, 10);
    });
    
    document.body.appendChild(scrollBtn);
}

// Add hover effects to cards
document.addEventListener('DOMContentLoaded', function() {
    const cards = document.querySelectorAll('.card, .earning-card, .testimonial-card');
    
    cards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-5px)';
            this.style.transition = 'all 0.3s ease';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
        });
    });
});

// Button click effects
document.addEventListener('DOMContentLoaded', function() {
    const buttons = document.querySelectorAll('.btn');
    
    buttons.forEach(button => {
        button.addEventListener('click', function(e) {
            const ripple = document.createElement('span');
            const rect = this.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            const x = e.clientX - rect.left - size / 2;
            const y = e.clientY - rect.top - size / 2;
            
            ripple.style.width = ripple.style.height = size + 'px';
            ripple.style.left = x + 'px';
            ripple.style.top = y + 'px';
            ripple.classList.add('ripple');
            
            this.appendChild(ripple);
            
            setTimeout(() => {
                ripple.remove();
            }, 600);
        });
    });
});

// Enhanced CSS animations
const style = document.createElement('style');
style.textContent = `
    .btn {
        position: relative;
        overflow: hidden;
    }
    
    .ripple {
        position: absolute;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.6);
        transform: scale(0);
        animation: ripple-animation 0.6s linear;
        pointer-events: none;
    }
    
    @keyframes ripple-animation {
        to {
            transform: scale(4);
            opacity: 0;
        }
    }
    
    .touch-device .btn:active {
        transform: scale(0.98);
    }
    
    .touch-device .card:active {
        transform: scale(0.99);
    }
`;
document.head.appendChild(style);

// Enhanced preloader with progress
function showPreloader() {
    if (sessionStorage.getItem('unguka_visited')) return;
    
    const preloader = document.createElement('div');
    preloader.innerHTML = `
        <div style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; 
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
                    display: flex; align-items: center; justify-content: center; 
                    z-index: 9999; flex-direction: column;">
            <div style="text-align: center; color: white;">
                <i class="fas fa-coins" style="font-size: 3rem; margin-bottom: 1rem; animation: pulse 1.5s infinite;"></i>
                <h3 style="margin-bottom: 1rem;">Loading UNGUKA...</h3>
                <div style="width: 200px; height: 4px; background: rgba(255,255,255,0.2); border-radius: 2px; overflow: hidden;">
                    <div id="preloader-progress" style="width: 0%; height: 100%; background: #ffc107; transition: width 0.3s ease;"></div>
                </div>
                <p style="margin-top: 0.5rem; font-size: 0.9rem; opacity: 0.8;">Preparing your earning dashboard...</p>
            </div>
        </div>
    `;
    document.body.appendChild(preloader);
    
    const progressBar = preloader.querySelector('#preloader-progress');
    let progress = 0;
    const progressInterval = setInterval(() => {
        progress += Math.random() * 30;
        if (progress >= 100) {
            progress = 100;
            clearInterval(progressInterval);
        }
        progressBar.style.width = progress + '%';
    }, 200);
    
    window.addEventListener('load', function() {
        setTimeout(() => {
            preloader.style.opacity = '0';
            preloader.style.transition = 'opacity 0.5s ease';
            setTimeout(() => {
                preloader.remove();
                sessionStorage.setItem('unguka_visited', 'true');
            }, 500);
        }, 1000);
    });
}

if (document.readyState === 'loading' && !sessionStorage.getItem('unguka_visited')) {
    showPreloader();
}

// Performance optimizations
function optimizePerformance() {
    let scrollTimeout;
    
    window.addEventListener('scroll', function() {
        clearTimeout(scrollTimeout);
        scrollTimeout = setTimeout(() => {
            // Scroll handling code here
        }, 16);
    }, { passive: true });
}

optimizePerformance();

// Add error handling
window.addEventListener('error', function(e) {
    console.error('UNGUKA Error:', e.error);
});

// Local storage helpers
const Storage = {
    set: (key, value) => {
        try {
            localStorage.setItem(`unguka_${key}`, JSON.stringify(value));
        } catch (e) {
            console.warn('Storage not available:', e);
        }
    },
    
    get: (key, defaultValue = null) => {
        try {
            const item = localStorage.getItem(`unguka_${key}`);
            return item ? JSON.parse(item) : defaultValue;
        } catch (e) {
            console.warn('Storage not available:', e);
            return defaultValue;
        }
    }
};

// Track page interactions
document.addEventListener('click', function(e) {
    const target = e.target.closest('a, button');
    if (target) {
        const action = target.textContent.trim();
        console.log('User clicked:', action);
    }
});

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
        console.log('UNGUKA Landing Page Loaded Successfully!');
    });
} else {
    console.log('UNGUKA Landing Page Loaded Successfully!');
}