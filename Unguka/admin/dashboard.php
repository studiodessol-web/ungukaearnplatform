<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Admin Panel - UNGUKA</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" rel="stylesheet">
    <link href="../assets/css/style.css" rel="stylesheet">
    <link href="admin.css" rel="stylesheet">
</head>
<body class="admin-body">
    <!-- Top Navigation -->
    <nav class="navbar navbar-expand-lg navbar-dark admin-nav">
        <div class="container-fluid">
            <a class="navbar-brand fw-bold" href="index.html">
                <i class="fas fa-shield-alt me-2"></i>UNGUKA Admin
            </a>
            <div class="d-flex align-items-center">
                <div class="admin-stats me-4 d-none d-md-flex">
                    <div class="stat-item me-3">
                        <i class="fas fa-users text-success me-1"></i>
                        <small>Users: <span id="total-users">8,500</span></small>
                    </div>
                    <div class="stat-item">
                        <i class="fas fa-coins text-warning me-1"></i>
                        <small>Revenue: <span id="total-revenue">63M FRW</span></small>
                    </div>
                </div>
                <div class="dropdown">
                    <button class="btn btn-outline-light btn-sm dropdown-toggle" type="button" data-bs-toggle="dropdown">
                        <i class="fas fa-user-shield me-1"></i><span class="admin-name">Admin</span>
                    </button>
                    <ul class="dropdown-menu dropdown-menu-end">
                        <li><a class="dropdown-item" href="#"><i class="fas fa-cog me-2"></i>Settings</a></li>
                        <li><hr class="dropdown-divider"></li>
                        <li><a class="dropdown-item" href="#" onclick="adminLogout()"><i class="fas fa-sign-out-alt me-2"></i>Logout</a></li>
                    </ul>
                </div>
            </div>
        </div>
    </nav>

    <div class="container-fluid">
        <div class="row">
            <!-- Sidebar -->
            <div class="col-lg-2 sidebar">
                <div class="sidebar-content">
                    <ul class="nav flex-column">
                        <li class="nav-item">
                            <a class="nav-link active" href="dashboard.php">
                                <i class="fas fa-tachometer-alt me-2"></i>Dashboard
                            </a>
                        </li>
                        <li class="nav-item">
                            <a class="nav-link" href="users.html">
                                <i class="fas fa-users me-2"></i>Users
                                <span class="badge bg-primary ms-auto" id="users-count">8,500</span>
                            </a>
                        </li>
                        <li class="nav-item">
                            <a class="nav-link" href="tasks.html">
                                <i class="fas fa-tasks me-2"></i>Tasks
                                <span class="badge bg-success ms-auto">45</span>
                            </a>
                        </li>
                        <li class="nav-item">
                            <a class="nav-link" href="withdrawals.html">
                                <i class="fas fa-money-bill-wave me-2"></i>Withdrawals
                                <span class="badge bg-warning ms-auto" id="pending-withdrawals">12</span>
                            </a>
                        </li>
                        <li class="nav-item">
                            <a class="nav-link" href="payment-methods.html">
                                <i class="fas fa-credit-card me-2"></i>Payment Methods
                                <span class="badge bg-info ms-auto" id="pending-verifications-nav">0</span>
                            </a>
                        </li>
                        <li class="nav-item">
                            <a class="nav-link" href="analytics.html">
                                <i class="fas fa-chart-bar me-2"></i>Analytics
                            </a>
                        </li>
                        <li class="nav-item">
                            <a class="nav-link" href="settings.html">
                                <i class="fas fa-cog me-2"></i>Settings
                            </a>
                        </li>
                    </ul>
                </div>
            </div>

            <!-- Main Content -->
            <div class="col-lg-10 main-content">
                <div class="page-header mb-4">
                    <h4>Admin Dashboard</h4>
                    <p class="text-muted">Overview of platform performance and statistics</p>
                </div>

                <!-- Stats Cards -->
                <div class="row mb-4">
                    <div class="col-md-3">
                        <div class="card admin-stat-card">
                            <div class="card-body">
                                <div class="d-flex align-items-center">
                                    <div class="stat-icon bg-primary">
                                        <i class="fas fa-users"></i>
                                    </div>
                                    <div class="ms-3">
                                        <h4 class="mb-0" id="dashboard-users">8,500</h4>
                                        <p class="text-muted mb-0">Total Users</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="col-md-3">
                        <div class="card admin-stat-card">
                            <div class="card-body">
                                <div class="d-flex align-items-center">
                                    <div class="stat-icon bg-success">
                                        <i class="fas fa-tasks"></i>
                                    </div>
                                    <div class="ms-3">
                                        <h4 class="mb-0" id="total-tasks">0</h4>
                                        <p class="text-muted mb-0">Tasks Completed</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="col-md-3">
                        <div class="card admin-stat-card">
                            <div class="card-body">
                                <div class="d-flex align-items-center">
                                    <div class="stat-icon bg-warning">
                                        <i class="fas fa-coins"></i>
                                    </div>
                                    <div class="ms-3">
                                        <h4 class="mb-0" id="total-paid">0 FRW</h4>
                                        <p class="text-muted mb-0">Task Earnings</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="col-md-3">
                        <div class="card admin-stat-card">
                            <div class="card-body">
                                <div class="d-flex align-items-center">
                                    <div class="stat-icon bg-info">
                                        <i class="fas fa-gift"></i>
                                    </div>
                                    <div class="ms-3">
                                        <h4 class="mb-0" id="total-bonuses">0 FRW</h4>
                                        <p class="text-muted mb-0">Welcome Bonuses</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Quick Actions -->
                <div class="row mb-4">
                    <div class="col-md-8">
                        <div class="card">
                            <div class="card-header">
                                <h6 class="mb-0">Quick Actions</h6>
                            </div>
                            <div class="card-body">
                                <div class="row g-3">
                                    <div class="col-md-4">
                                        <button class="btn btn-primary w-100" onclick="createTask()">
                                            <i class="fas fa-plus me-2"></i>Create Task
                                        </button>
                                    </div>
                                    <div class="col-md-4">
                                        <button class="btn btn-success w-100" onclick="approveWithdrawals()">
                                            <i class="fas fa-check me-2"></i>Approve Withdrawals
                                        </button>
                                    </div>
                                    <div class="col-md-4">
                                        <button class="btn btn-warning w-100" onclick="sendNotification()">
                                            <i class="fas fa-bell me-2"></i>Send Notification
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="col-md-4">
                        <div class="card">
                            <div class="card-header">
                                <h6 class="mb-0">System Status</h6>
                            </div>
                            <div class="card-body">
                                <div class="status-item mb-2">
                                    <div class="d-flex justify-content-between">
                                        <span>Server Status</span>
                                        <span class="badge bg-success">Online</span>
                                    </div>
                                </div>
                                <div class="status-item mb-2">
                                    <div class="d-flex justify-content-between">
                                        <span>Database</span>
                                        <span class="badge bg-success">Connected</span>
                                    </div>
                                </div>
                                <div class="status-item">
                                    <div class="d-flex justify-content-between">
                                        <span>Payment Gateway</span>
                                        <span class="badge bg-success">Active</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Recent Activity & Live Users -->
                <div class="row">
                    <div class="col-md-6">
                        <div class="card">
                            <div class="card-header">
                                <h6 class="mb-0">Recent User Activity</h6>
                            </div>
                            <div class="card-body">
                                <div id="recent-activity">
                                    <!-- Real activity will be loaded here -->
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="col-md-6">
                        <div class="card">
                            <div class="card-header">
                                <h6 class="mb-0">Pending Actions</h6>
                            </div>
                            <div class="card-body">
                                <div id="pending-actions">
                                    <!-- Real pending actions will be loaded here -->
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <!-- Create Task Modal -->
    <div class="modal fade" id="createTaskModal" tabindex="-1">
        <div class="modal-dialog">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title">Create New Task</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                </div>
                <div class="modal-body">
                    <form id="createTaskForm">
                        <div class="mb-3">
                            <label class="form-label">Task Type</label>
                            <select class="form-control" required>
                                <option value="video">Video Task</option>
                                <option value="social">Social Media Task</option>
                                <option value="survey">Survey Task</option>
                            </select>
                        </div>
                        <div class="mb-3">
                            <label class="form-label">Task Title</label>
                            <input type="text" class="form-control" placeholder="Enter task title" required>
                        </div>
                        <div class="mb-3">
                            <label class="form-label">Reward Amount (FRW)</label>
                            <input type="number" class="form-control" min="100" placeholder="Enter reward amount" required>
                        </div>
                        <div class="mb-3">
                            <label class="form-label">Task Description</label>
                            <textarea class="form-control" rows="3" placeholder="Describe the task" required></textarea>
                        </div>
                        <button type="submit" class="btn btn-primary w-100">Create Task</button>
                    </form>
                </div>
            </div>
        </div>
    </div>

    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
    <script src="../assets/js/app.js"></script>
    <script src="admin.js"></script>
</body>
</html>