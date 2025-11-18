const express = require('express');
const cors = require('cors');
const { createClient } = require('@supabase/supabase-js');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Supabase client
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Auth middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (!token) return res.sendStatus(401);
  
  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

// User Registration
app.post('/api/register', async (req, res) => {
  try {
    const { name, email, phone, referralCode } = req.body;
    
    // Generate unique referral code
    const userReferralCode = Math.random().toString(36).substring(2, 8).toUpperCase();
    
    let referredBy = null;
    if (referralCode) {
      const { data: referrer } = await supabase
        .from('users')
        .select('id')
        .eq('referral_code', referralCode)
        .single();
      referredBy = referrer?.id;
    }
    
    const { data, error } = await supabase
      .from('users')
      .insert([{
        name,
        email,
        phone,
        referral_code: userReferralCode,
        referred_by: referredBy
      }])
      .select()
      .single();
    
    if (error) throw error;
    
    // Update referrer's referral count
    if (referredBy) {
      await supabase.rpc('increment_referrals', { user_id: referredBy });
    }
    
    const token = jwt.sign({ userId: data.id }, process.env.JWT_SECRET);
    res.json({ token, user: data });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// User Login
app.post('/api/login', async (req, res) => {
  try {
    const { email } = req.body;
    
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .single();
    
    if (error || !data) {
      return res.status(401).json({ error: 'User not found' });
    }
    
    const token = jwt.sign({ userId: data.id }, process.env.JWT_SECRET);
    res.json({ token, user: data });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Get user profile
app.get('/api/profile', authenticateToken, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', req.user.userId)
      .single();
    
    if (error) throw error;
    res.json(data);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Get available tasks
app.get('/api/tasks', authenticateToken, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .eq('is_active', true);
    
    if (error) throw error;
    res.json(data);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Complete task
app.post('/api/tasks/:taskId/complete', authenticateToken, async (req, res) => {
  try {
    const { taskId } = req.params;
    
    // Get task details
    const { data: task, error: taskError } = await supabase
      .from('tasks')
      .select('*')
      .eq('id', taskId)
      .single();
    
    if (taskError || !task) {
      return res.status(404).json({ error: 'Task not found' });
    }
    
    // Record task completion
    const { error: completionError } = await supabase
      .from('user_tasks')
      .insert([{
        user_id: req.user.userId,
        task_id: taskId,
        reward_earned: task.reward
      }]);
    
    if (completionError) throw completionError;
    
    // Add transaction
    await supabase
      .from('transactions')
      .insert([{
        user_id: req.user.userId,
        type: 'earning',
        amount: task.reward,
        description: `Completed task: ${task.title}`
      }]);
    
    // Update user balance
    await supabase.rpc('update_user_balance', {
      user_id: req.user.userId,
      amount: task.reward
    });
    
    res.json({ message: 'Task completed successfully', reward: task.reward });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Request withdrawal
app.post('/api/withdraw', authenticateToken, async (req, res) => {
  try {
    const { amount, phoneNumber } = req.body;
    
    if (amount < 10000) {
      return res.status(400).json({ error: 'Minimum withdrawal is 10,000 FRW' });
    }
    
    // Check user balance
    const { data: user } = await supabase
      .from('users')
      .select('balance')
      .eq('id', req.user.userId)
      .single();
    
    if (user.balance < amount) {
      return res.status(400).json({ error: 'Insufficient balance' });
    }
    
    // Create withdrawal request
    const { error } = await supabase
      .from('withdrawals')
      .insert([{
        user_id: req.user.userId,
        amount,
        phone_number: phoneNumber
      }]);
    
    if (error) throw error;
    
    res.json({ message: 'Withdrawal request submitted successfully' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Admin login
app.post('/api/admin/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    
    const { data, error } = await supabase
      .from('admins')
      .select('*')
      .eq('username', username)
      .single();
    
    if (error || !data) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    const isValid = await bcrypt.compare(password, data.password_hash);
    if (!isValid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    const token = jwt.sign({ adminId: data.id, role: 'admin' }, process.env.JWT_SECRET);
    res.json({ token, admin: data });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});