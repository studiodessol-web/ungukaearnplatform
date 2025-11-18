# UNGUKA Platform

A complete earning platform where users can complete tasks and earn money.

## Features

- User registration and login
- Task completion system (videos, social media, surveys)
- Referral system with unique codes
- Withdrawal requests
- Admin panel
- Real-time balance updates

## Setup Instructions

### Backend (API Server)

1. Install dependencies:
```bash
npm install
```

2. Configure environment variables in `.env`:
```
SUPABASE_URL=your_supabase_url_here
SUPABASE_ANON_KEY=your_supabase_anon_key_here
JWT_SECRET=your_jwt_secret_here
PORT=3000
```

3. Run the database setup script in Supabase
4. Start the server:
```bash
npm start
```

### Frontend (Netlify Deployment)

1. Upload the `public` folder to Netlify
2. Configure build settings:
   - Build command: `echo 'Build complete'`
   - Publish directory: `public`
3. Update the API_BASE URL in `app.js` to your backend URL

### Database Functions

Add these functions to your Supabase database:

```sql
-- Function to increment referrals
CREATE OR REPLACE FUNCTION increment_referrals(user_id UUID)
RETURNS void AS $$
BEGIN
  UPDATE users SET referrals = referrals + 1 WHERE id = user_id;
END;
$$ LANGUAGE plpgsql;

-- Function to update user balance
CREATE OR REPLACE FUNCTION update_user_balance(user_id UUID, amount INTEGER)
RETURNS void AS $$
BEGIN
  UPDATE users SET 
    balance = balance + amount,
    total_earned = total_earned + amount,
    tasks_completed = tasks_completed + 1
  WHERE id = user_id;
END;
$$ LANGUAGE plpgsql;
```

## Admin Credentials

- Username: ndabafite
- Email: admin@gmail.com
- Password: @Lucky1234

## API Endpoints

- `POST /api/register` - User registration
- `POST /api/login` - User login
- `GET /api/profile` - Get user profile
- `GET /api/tasks` - Get available tasks
- `POST /api/tasks/:id/complete` - Complete a task
- `POST /api/withdraw` - Request withdrawal
- `POST /api/admin/login` - Admin login

## Deployment

1. **Backend**: Deploy to Heroku, Railway, or any Node.js hosting
2. **Frontend**: Deploy to Netlify using the `public` folder
3. **Database**: Already configured with Supabase

## Security Notes

- Update the admin password hash in the database
- Use strong JWT secrets
- Enable HTTPS in production
- Configure CORS properly for your domain