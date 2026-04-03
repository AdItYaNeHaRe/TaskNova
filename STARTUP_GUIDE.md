# TaskNova Startup Guide

## Quick Start (Recommended)

### Option 1: Using Two Terminal Windows (Easiest)

**Terminal 1 - Backend Server:**

```bash
cd d:\TaskNova\backend
python manage.py runserver
```

**Terminal 2 - Frontend Server:**

```bash
cd d:\TaskNova\frontend\TaskNova
npm run dev
```

Then open your browser to: **http://localhost:5173**

### Option 2: Using VS Code Split Terminal

1. Open integrated terminal in VS Code
2. Split terminal (Ctrl+Shift+5)
3. In left terminal:
   ```bash
   cd d:\TaskNova\backend
   python manage.py runserver
   ```
4. In right terminal:
   ```bash
   cd d:\TaskNova\frontend\TaskNova
   npm run dev
   ```

---

## Testing the Complete Flow

### 1. Register a New Account

- Navigate to: http://localhost:5173/register
- Fill in:
  - Email: `testuser@example.com`
  - Password: `TestPassword123` (minimum 8 characters)
  - Confirm Password: `TestPassword123`
  - First Name & Last Name (optional)
- Click "Create account"
- You should be redirected to the dashboard

### 2. Login

- Navigate to: http://localhost:5173/login
- Use the same email and password you just registered with
- Click "Sign in"
- You should be redirected to the dashboard

### 3. API Verification

Run this Python script to verify all endpoints:

```bash
cd d:\TaskNova\backend
python test_api.py
```

---

## Troubleshooting

### Error: "Make sure the backend server is running at http://127.0.0.1:8000"

**Solution:** The Django backend server is not running. Start it with:

```bash
cd d:\TaskNova\backend
python manage.py runserver
```

### Error: Port 8000 already in use

**Solution:** Either kill the process using port 8000 or run on a different port:

```bash
python manage.py runserver 0.0.0.0:8001
```

Then update `.env` in the frontend: `VITE_API_URL=http://localhost:8001`

### Error: Port 5173 already in use

**Solution:** Run npm on a different port:

```bash
npm run dev -- --port 5174
```

---

## API Endpoints

All endpoints are available at: `http://127.0.0.1:8000/api/auth/`

| Method | Endpoint            | Purpose                          |
| ------ | ------------------- | -------------------------------- |
| POST   | `/register/`        | Create new account               |
| POST   | `/login/`           | Sign in user                     |
| POST   | `/logout/`          | Sign out user                    |
| GET    | `/profile/`         | Get user profile (requires auth) |
| POST   | `/token/refresh/`   | Refresh JWT token                |
| POST   | `/change-password/` | Change password (requires auth)  |

---

## Key Configuration Files

- **Backend Settings:** `backend/TaskNova/settings.py`
  - CORS enabled for `http://localhost:3000` and `http://localhost:5173`
  - SQLite database at `backend/db.sqlite3`

- **Frontend Config:** `frontend/TaskNova/.env`
  - `VITE_API_URL=http://localhost:8000`

- **Frontend API Service:** `frontend/TaskNova/src/services/api.js`
  - Axios instance with JWT token handling
  - Automatic token refresh on 401 errors

---

## Database

To reset the database:

```bash
cd d:\TaskNova\backend
python manage.py flush
python manage.py migrate
```

To see registered users:

```bash
cd d:\TaskNova\backend
python manage.py shell
>>> from users.models import User
>>> User.objects.all()
```

---

## Common Issues & Solutions

### Issue: Registration/Login returns 400 Bad Request

- **Check:** Is backend server running? (http://127.0.0.1:8000 should be accessible)
- **Check:** Are you filling all required fields?
- **Check:** Is email valid format?
- **Check:** Is password at least 8 characters?

### Issue: Token refresh not working

- **Solution:** Clear browser localStorage and login again
- In browser console: `localStorage.clear()`

### Issue: CORS errors

- **Solution:** Ensure backend CORS settings include your frontend URL
- Check `CORS_ALLOWED_ORIGINS` in `backend/TaskNova/settings.py`
