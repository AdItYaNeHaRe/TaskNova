# TaskNova - Quick Start Guide

## Pre-Flight Checklist

- [ ] Python 3.11+ installed
- [ ] Node.js 18+ installed
- [ ] Backend server has been started
- [ ] Frontend server has been started
- [ ] Automated tests all pass

---

## Starting the System (3 steps, 1 minute)

### Step 1: Start Backend Server

Open PowerShell/Terminal and run:

```powershell
cd d:\TaskNova\backend
python manage.py runserver
```

**Expected output:**

```
Starting development server at http://127.0.0.1:8000/
Quit the server with CTRL-BREAK.
```

✅ Backend is ready when you see this message

### Step 2: Start Frontend Server

Open a **NEW** PowerShell/Terminal window and run:

```powershell
cd d:\TaskNova\frontend\TaskNova
npm run dev
```

**Expected output:**

```
  VITE v... ready in ... ms

  ➜  Local:   http://localhost:5173/
  ➜  press h + enter to show help
```

✅ Frontend is ready when you see this message

### Step 3: Open in Browser

Navigate to: **http://localhost:5173**

---

## Testing the System

### Automated Testing (Recommended First Step)

Before manually testing, verify everything works programmatically:

```bash
cd d:\TaskNova\backend
python test_api.py
```

This will test:

1. ✓ Server connectivity
2. ✓ User registration
3. ✓ User login
4. ✓ Invalid data rejection
5. ✓ Protected endpoints
6. ✓ Unauthorized access blocking

**Expected Result:** `All tests passed! (7/7 - 100%)`

---

## Manual Testing Flow

### Test 1: User Registration

1. **Navigate to:** http://localhost:5173/register
2. **Fill out form:**
   - First Name: `John`
   - Last Name: `Doe`
   - Email: `john@example.com`
   - Password: `Password123!` (8+ characters)
   - Confirm Password: `Password123!` (must match)

3. **Click:** "Create account" button
4. **Expected:**
   - Page redirects to Dashboard
   - No red error messages
   - User is now logged in

### Test 2: User Login

1. **Go back to login:** http://localhost:5173/login
2. **OR** Click "Sign out" from dashboard, then login
3. **Enter credentials:**
   - Email: `john@example.com`
   - Password: `Password123!`
4. **Click:** "Sign in" button
5. **Expected:**
   - Page redirects to Dashboard
   - No red error messages
   - Dashboard loads your user data

### Test 3: Error Handling

#### Invalid Registration (Mismatched Passwords)

1. Go to http://localhost:5173/register
2. Enter all fields but confirm password doesn't match
3. Notice: Submit button is **disabled** (grayed out)
4. Fix it: Retype confirm password to match
5. Notice: Submit button becomes **enabled**
6. **Expected:** Form validation works

#### Invalid Login (Wrong Password)

1. Go to http://localhost:5173/login
2. Enter email `john@example.com`
3. Enter password `WrongPassword`
4. Click "Sign in"
5. **Expected:**
   - Red error box appears
   - Error message: "Invalid email or password"
   - Stay on login page

#### Invalid Registration (Duplicate Email)

1. Try to register with `john@example.com` again
2. **Expected:**
   - Red error box appears
   - Error message about duplicate email
   - Stay on registration page

---

## Debugging Tips

### Open Browser Console (F12)

When something doesn't work:

1. Press **F12** to open Developer Tools
2. Click **Console** tab
3. Look for error messages
4. Copy full error message if you need help

### Check Network Requests

1. Press **F12**
2. Click **Network** tab
3. Try login/register
4. Click on the request (e.g., "register" or "login")
5. Check:
   - **Status:** Should be 200 or 201
   - **Request:** Shows data sent to backend
   - **Response:** Shows data received from backend

### Check Backend Console

- Look at the PowerShell window where Django is running
- You'll see requests logged like:
  ```
  POST /api/auth/register/ HTTP/1.1" 201 Created
  ```

### Common Issues

#### "Cannot GET /register"

- Backend server might not be running
- Check backend terminal for errors
- Restart with: `python manage.py runserver`

#### "Failed to fetch" or Connection Error

- Backend server is not running
- Start it: `cd d:\TaskNova\backend && python manage.py runserver`

#### 400 Bad Request

- Check browser console for detailed error
- Possible causes:
  - Missing required field
  - Duplicate email
  - Password too short
  - Passwords don't match

#### JWT Token Errors

- Try clearing localStorage:
  - Press F12 → Application → LocalStorage → Clear All
  - Log out and log back in

---

## What to Check After Starting

### Backend Status

```
✓ Django server running at http://127.0.0.1:8000
✓ Database: d:\TaskNova\backend\db.sqlite3 exists
✓ No error messages in console
```

### Frontend Status

```
✓ Vite dev server running at http://localhost:5173
✓ No "Failed to compile" errors
✓ Network tab shows successful API requests
```

### API Status

```
✓ POST /api/auth/register/ returns 201
✓ POST /api/auth/login/ returns 200
✓ GET /api/auth/profile/ returns 200 (with Bearer token)
```

---

## File Locations

| Component     | Location                             |
| ------------- | ------------------------------------ |
| Backend Code  | `d:\TaskNova\backend\`               |
| Frontend Code | `d:\TaskNova\frontend\TaskNova\`     |
| Database      | `d:\TaskNova\backend\db.sqlite3`     |
| Static Files  | `d:\TaskNova\frontend\TaskNova\src\` |
| API Tests     | `d:\TaskNova\backend\test_api.py`    |
| Test Report   | `d:\TaskNova\TEST_RESULTS.md`        |

---

## API Endpoints Reference

| Endpoint                   | Method | Auth | Purpose              |
| -------------------------- | ------ | ---- | -------------------- |
| `/api/auth/register/`      | POST   | ✗    | Create new user      |
| `/api/auth/login/`         | POST   | ✗    | Get tokens           |
| `/api/auth/logout/`        | POST   | ✓    | Revoke tokens        |
| `/api/auth/profile/`       | GET    | ✓    | Get user profile     |
| `/api/auth/token/refresh/` | POST   | ✓    | Refresh access token |

---

## Environment Variables

All important settings are in `backend/TaskNova/settings.py`:

```python
# Database
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.sqlite3',
        'NAME': BASE_DIR / 'db.sqlite3',
    }
}

# Authentication
AUTH_USER_MODEL = 'users.User'
SIMPLE_JWT = {
    'ACCESS_TOKEN_LIFETIME': timedelta(minutes=5),
    'REFRESH_TOKEN_LIFETIME': timedelta(days=1),
}

# CORS (for frontend)
CORS_ALLOWED_ORIGINS = [
    'http://localhost:3000',
    'http://localhost:5173',
]
```

No manual configuration needed - this is already set up!

---

## Stopping the Servers

### Backend

- Press **CTRL + BREAK** in the backend terminal

### Frontend

- Press **CTRL + C** in the frontend terminal

---

## Restarting

If something goes wrong:

1. Stop both servers (CTRL+C or CTRL+BREAK)
2. Wait 2-3 seconds
3. Start backend again: `python manage.py runserver`
4. Start frontend again: `npm run dev`
5. Refresh browser (F5)

---

## Support Checklist

If you encounter issues, try these in order:

- [ ] Both servers are running (check both terminal windows)
- [ ] No "error" or "failed" messages in either terminal
- [ ] Browser console (F12) shows no red error messages
- [ ] Closer the browser and reopen http://localhost:5173
- [ ] Run API tests: `python test_api.py`
- [ ] Clear browser cache: CTRL + SHIFT + DELETE
- [ ] Restart both servers
- [ ] Restart VS Code

---

## Success Indicators

You'll know everything is working when:

✅ You see the TaskNova dashboard
✅ You can register a new user
✅ You can log in with that user
✅ You can log out
✅ Invalid credentials show error messages
✅ Form validation prevents invalid submissions
✅ API test script shows 7/7 tests passed

---

## Next Steps

Once confirmed working:

1. Explore other pages (Tasks, Analytics, etc.)
2. Test creating/editing tasks
3. Check API structure for integrations
4. Review code to understand the architecture

---

**Happy testing! 🎉**

_If you run into any issues, check TEST_RESULTS.md for detailed explanation of what each component does._
