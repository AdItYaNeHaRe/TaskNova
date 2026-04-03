# TaskNova - AI-Powered Task Management System

<div align="center">

![TaskNova](https://img.shields.io/badge/TaskNova-AI%20Task%20Management-blue?style=flat-square)
![Python](https://img.shields.io/badge/Python-3.11%2B-blue?style=flat-square)
![Django](https://img.shields.io/badge/Django-4.2-darkgreen?style=flat-square)
![React](https://img.shields.io/badge/React-18%2B-61dafb?style=flat-square)
![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)

**A modern, AI-powered task management platform with intelligent insights, analytics, and productivity recommendations.**

[Live Demo](#) • [Documentation](#documentation) • [Contributing](#contributing)

</div>

---

## 📋 Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Getting Started](#getting-started)
- [API Documentation](#api-documentation)
- [Development](#development)
- [Testing](#testing)
- [Contributing](#contributing)
- [License](#license)

---

## 🎯 Overview

**TaskNova** is an intelligent task management application that combines traditional task management with AI-powered insights and analytics. It helps users organize, prioritize, and complete their tasks efficiently while providing data-driven recommendations based on productivity patterns.

**Key Problem Solved:** Users struggle with task organization, priority management, and understanding their productivity patterns. TaskNova uses AI to provide intelligent insights, deadline warnings, workload analysis, and personalized recommendations.

---

## ✨ Key Features

### 📌 Core Task Management

- ✅ **Create, Read, Update, Delete (CRUD)** - Full task management with status tracking
- ✅ **Task Categories** - Organize tasks by custom categories
- ✅ **Priority Levels** - Set task priority (High, Medium, Low)
- ✅ **Due Dates & Reminders** - Track deadlines and set reminders
- ✅ **Task Filters & Search** - Advanced filtering and search capabilities
- ✅ **Recurring Tasks** - Support for daily, weekly, monthly recurring patterns

### 🤖 AI-Powered Features

- ✅ **Smart Insights** - AI-generated productivity insights and patterns
- ✅ **Deadline Risk Analysis** - Identifies tasks at risk of missing deadlines
- ✅ **Workload Assessment** - Analyzes current workload (Light, Moderate, Heavy, Overload)
- ✅ **Productivity Tips** - Daily AI-generated productivity recommendations
- ✅ **Task Recommendations** - AI-ranked prioritization suggestions

### 📊 Analytics & Insights

- ✅ **Productivity Dashboard** - Track completion rates and trends
- ✅ **Performance Metrics** - Daily goals, completion rates, streaks
- ✅ **Category Analytics** - Performance breakdown by category
- ✅ **Time-based Insights** - Completion patterns and trends over time
- ✅ **Data Export** - Export analytics and task data

### 👤 User Management

- ✅ **JWT Authentication** - Secure token-based authentication
- ✅ **User Profiles** - Customizable user profiles with avatar support
- ✅ **Preferences** - Theme, language, timezone, notification settings
- ✅ **Privacy Controls** - Granular privacy and sharing settings
- ✅ **Account Security** - Password change, 2FA, session management

### 🎨 User Interface

- ✅ **Responsive Design** - Works on desktop, tablet, and mobile
- ✅ **Dark/Light Mode** - Theme switching support
- ✅ **Modern UI** - Built with Tailwind CSS for beautiful components
- ✅ **Real-time Updates** - Instant UI updates with React Query

---

## 🛠 Tech Stack

### Backend

| Technology                        | Purpose               |
| --------------------------------- | --------------------- |
| **Python 3.11+**                  | Core language         |
| **Django 4.2**                    | Web framework         |
| **Django REST Framework**         | API development       |
| **djangorestframework-simplejwt** | JWT authentication    |
| **PostgreSQL / SQLite**           | Database              |
| **Celery**                        | Async task processing |
| **CORS Headers**                  | Cross-origin requests |

### Frontend

| Technology          | Purpose                 |
| ------------------- | ----------------------- |
| **React 18+**       | UI framework            |
| **Vite**            | Build tool & dev server |
| **TailwindCSS**     | Styling & components    |
| **React Router**    | Client-side routing     |
| **Axios**           | HTTP client             |
| **React Query**     | Server state management |
| **React Hot Toast** | Notifications           |
| **Lucide React**    | Icons                   |
| **date-fns**        | Date manipulation       |

### DevTools

| Tool       | Purpose          |
| ---------- | ---------------- |
| **Git**    | Version control  |
| **ESLint** | Code linting     |
| **Pytest** | Backend testing  |
| **Vitest** | Frontend testing |

---

## 📁 Project Structure

```
TaskNova/
├── backend/                              # Django backend
│   ├── TaskNova/                        # Main project settings
│   │   ├── settings.py                  # Django configuration
│   │   ├── urls.py                      # URL routing
│   │   ├── wsgi.py                      # WSGI application
│   │   └── asgi.py                      # ASGI application
│   │
│   ├── users/                           # User management app
│   │   ├── models.py                    # User & Profile models
│   │   ├── serializers.py               # DRF serializers
│   │   ├── views.py                     # API views
│   │   ├── urls.py                      # URL routes
│   │   └── migrations/                  # Database migrations
│   │
│   ├── tasks/                           # Task management app
│   │   ├── models.py                    # Task & Category models
│   │   ├── serializers.py               # Task serializers
│   │   ├── views.py                     # Task API views
│   │   ├── filters.py                   # Task filtering
│   │   ├── urls.py                      # Task URLs
│   │   └── migrations/
│   │
│   ├── ai_engine/                       # AI features app
│   │   ├── models.py                    # Insight & Analytics models
│   │   ├── serializers.py               # AI serializers
│   │   ├── views.py                     # AI API views
│   │   ├── ai_service.py                # AI logic
│   │   ├── urls.py                      # AI URLs
│   │   └── migrations/
│   │
│   ├── analytics/                       # Analytics app
│   │   ├── models.py                    # Analytics models
│   │   ├── serializers.py               # Analytics serializers
│   │   ├── views.py                     # Analytics views
│   │   ├── services.py                  # Analytics logic
│   │   ├── urls.py                      # Analytics URLs
│   │   └── migrations/
│   │
│   ├── manage.py                        # Django CLI
│   ├── requirements.txt                 # Python dependencies
│   ├── db.sqlite3                       # SQLite database
│   └── .env.example                     # Environment variables template
│
├── frontend/                             # React frontend
│   └── TaskNova/
│       ├── src/
│       │   ├── pages/                   # Page components
│       │   │   ├── DashboardPage.jsx
│       │   │   ├── ProfilePage.jsx
│       │   │   ├── AnalyticsPage.jsx
│       │   │   ├── AIInsightsPage.jsx
│       │   │   ├── CategoriesPage.jsx
│       │   │   └── NotFoundPage.jsx
│       │   │
│       │   ├── components/              # Reusable components
│       │   │   ├── layout/              # Layout components
│       │   │   ├── ui/                  # UI elements (Button, Input, etc)
│       │   │   ├── common/              # Common components
│       │   │   ├── profile/             # Profile components
│       │   │   └── routing/             # Route protection
│       │   │
│       │   ├── hooks/                   # Custom React hooks
│       │   │   ├── useAuth.js
│       │   │   ├── useTasks.js
│       │   │   ├── useAI.js
│       │   │   ├── useProfile.js
│       │   │   └── ...
│       │   │
│       │   ├── services/                # API services
│       │   │   ├── api.js               # Axios instance
│       │   │   ├── authService.js
│       │   │   ├── taskService.js
│       │   │   ├── profileService.js
│       │   │   └── ...
│       │   │
│       │   ├── context/                 # React Context
│       │   │   └── AuthContext.jsx
│       │   │
│       │   ├── utils/                   # Utility functions
│       │   │   ├── helpers.js
│       │   │   ├── avatarUtils.js
│       │   │   └── passwordStrength.js
│       │   │
│       │   ├── App.jsx                  # Root component
│       │   ├── main.jsx                 # Entry point
│       │   └── index.css                # Global styles
│       │
│       ├── public/                      # Static assets
│       ├── package.json                 # Dependencies
│       ├── vite.config.js              # Vite configuration
│       ├── eslint.config.js            # ESLint configuration
│       └── README.md
│
├── QUICK_START.md                       # Quick start guide
├── README.md                            # This file
├── .gitignore
└── .env.example                         # Environment template
```

---

## 📋 Prerequisites

Before you begin, ensure you have:

- **Python 3.11 or higher** - [Download](https://www.python.org/)
- **Node.js 18+ & npm** - [Download](https://nodejs.org/)
- **Git** - [Download](https://git-scm.com/)
- **Virtual Environment** - `python -m venv`
- **Text Editor/IDE** - VS Code, PyCharm, etc.

---

## 🚀 Installation

### 1️⃣ Clone the Repository

```bash
git clone https://github.com/yourusername/TaskNova.git
cd TaskNova
```

### 2️⃣ Backend Setup

```bash
# Navigate to backend
cd backend

# Create virtual environment
python -m venv .venv

# Activate virtual environment
# On Windows:
.venv\Scripts\activate
# On macOS/Linux:
source .venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Create .env file (copy from .env.example)
copy .env.example .env
# Edit .env with your configuration

# Run migrations
python manage.py migrate

# Create superuser (admin account)
python manage.py createsuperuser

# Collect static files
python manage.py collectstatic

# Start backend server
python manage.py runserver
```

**Backend will run at:** `http://127.0.0.1:8000/`

### 3️⃣ Frontend Setup

```bash
# Open NEW terminal window
# Navigate to frontend
cd frontend/TaskNova

# Install dependencies
npm install

# Start development server
npm run dev
```

**Frontend will run at:** `http://localhost:5173/`

### 4️⃣ Access the Application

- **Frontend:** Open browser to `http://localhost:5173/`
- **Admin Panel:** Go to `http://127.0.0.1:8000/admin/` (login with superuser credentials)
- **API Documentation:** `http://127.0.0.1:8000/api/` (if DRF browsable API is enabled)

---

## 🎮 Getting Started

### First Time Setup Checklist

- [ ] Clone repository
- [ ] Install backend dependencies & create database
- [ ] Install frontend dependencies
- [ ] Start both servers
- [ ] Create user account
- [ ] Create your first task
- [ ] View AI insights

### Quick Test

1. **Register a new account:**
   - Go to signup page
   - Enter email, password, and name
   - Click "Sign Up"

2. **Create a task:**
   - Click "+ New Task"
   - Enter task title, description, due date
   - Set priority and category
   - Click "Create Task"

3. **View insights:**
   - Navigate to "AI Insights" page
   - See your productivity metrics
   - Get personalized recommendations

---

## 📚 API Documentation

### Authentication Endpoints

```
POST   /api/auth/register/           - Register new user
POST   /api/auth/login/              - Login and get tokens
POST   /api/auth/logout/             - Logout user
POST   /api/auth/token/refresh/      - Refresh access token
GET    /api/auth/profile/            - Get user profile
PATCH  /api/auth/profile/            - Update profile
POST   /api/auth/change-password/    - Change password
```

### Task Endpoints

```
GET    /api/tasks/                   - List all tasks
POST   /api/tasks/                   - Create new task
GET    /api/tasks/{id}/              - Get task detail
PATCH  /api/tasks/{id}/              - Update task
DELETE /api/tasks/{id}/              - Delete task
GET    /api/tasks/categories/        - List categories
```

### AI & Analytics Endpoints

```
GET    /api/ai/insights/             - Get insights
GET    /api/ai/deadline-risk/        - Get deadline risks
GET    /api/ai/workload/             - Get workload analysis
GET    /api/ai/recommendations/      - Get recommendations
GET    /api/analytics/stats/         - Get analytics stats
GET    /api/analytics/trends/        - Get productivity trends
```

### Complete API Reference

See [API_REFERENCE.md](./API_REFERENCE.md) for detailed endpoint documentation.

---

## 🛠 Development

### Running Tests

**Backend Tests:**

```bash
cd backend
pytest
# or with coverage
pytest --cov=.
```

**Frontend Tests:**

```bash
cd frontend/TaskNova
npm run test
```

### Code Quality

**Backend:**

```bash
# Lint Python code
flake8 .

# Format code
black .
```

**Frontend:**

```bash
# Lint JavaScript
npm run lint

# Format code
npm run format
```

### Environment Variables

Create `.env` file in `backend/` directory:

```env
# Django
DEBUG=True
SECRET_KEY=your-secret-key-here
ALLOWED_HOSTS=localhost,127.0.0.1

# Database (SQLite default)
DB_ENGINE=django.db.backends.sqlite3
DB_NAME=db.sqlite3

# Or use PostgreSQL:
# DB_ENGINE=django.db.backends.postgresql
# DB_NAME=tasknova
# DB_USER=postgres
# DB_PASSWORD=your_password
# DB_HOST=localhost
# DB_PORT=5432

# CORS
CORS_ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000

# Email (for notifications)
EMAIL_BACKEND=django.core.mail.backends.console.EmailBackend
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_HOST_USER=your-email@gmail.com
EMAIL_HOST_PASSWORD=your-app-password

# JWT
JWT_ALGORITHM=HS256
JWT_EXPIRATION_HOURS=24

# AI Service (if using external API)
OPENAI_API_KEY=your-key-here
```

---

## 📊 How It Works

### User Journey

```
1. User Registration
   ├─ Sign up with email/password
   ├─ Email verification (optional)
   └─ Redirect to dashboard

2. Task Creation
   ├─ Create tasks with title, description
   ├─ Set priority, due date, category
   └─ Tasks stored in database

3. AI Analysis (Background)
   ├─ Analyze all user tasks
   ├─ Generate insights
   ├─ Calculate deadline risks
   ├─ Assess workload
   └─ Create recommendations

4. Dashboard View
   ├─ Display all tasks
   ├─ Show analytics
   ├─ Display AI insights
   └─ Real-time updates

5. Profile Management
   ├─ Update personal info
   ├─ Notification preferences
   ├─ privacy settings
   └─ Security settings
```

### Data Flow

```
Frontend (React)
    ↓ (HTTPS/AXIOS)
API Layer (Django REST)
    ↓ (Route to Views)
Business Logic Layer (Services)
    ↓ (Query/Process)
Database Layer (Models)
```

### Authentication Flow

```
1. User enters credentials
   ↓
2. Backend validates email/password
   ↓
3. Generate JWT tokens (access + refresh)
   ↓
4. Frontend stores tokens (localStorage)
   ↓
5. Every API request includes Bearer token
   ↓
6. Backend validates token before processing
```

---

## 🔒 Security Features

- ✅ **JWT Authentication** - Secure token-based auth
- ✅ **CORS Protection** - Cross-origin request security
- ✅ **CSRF Tokens** - Form submission protection
- ✅ **Password Hashing** - bcrypt + PBKDF2
- ✅ **SQL Injection Prevention** - ORM protection
- ✅ **XSS Protection** - React escaping + CSP headers
- ✅ **Rate Limiting** - Prevent brute force attacks
- ✅ **HTTPS Ready** - Secure connection support

---

## 📈 Performance Optimizations

- ✅ **React Query Caching** - Efficient data fetching
- ✅ **Pagination** - Handle large datasets
- ✅ **Lazy Loading** - Components load on demand
- ✅ **Image Optimization** - Responsive images
- ✅ **CSS Minification** - Production builds
- ✅ **Code Splitting** - Chunk-based loading
- ✅ **Database Indexing** - Fast queries

---

## 🐛 Troubleshooting

### Backend Won't Start

```bash
# Clear cache and migrations
python manage.py makemigrations
python manage.py migrate

# Reset database (careful!)
rm db.sqlite3
python manage.py migrate
```

### Frontend Not Loading

```bash
# Clear npm cache
npm cache clean --force

# Reinstall dependencies
rm -rf node_modules
npm install

# Start fresh
npm run dev
```

### CORS Errors

- Check `CORS_ALLOWED_ORIGINS` in `.env`
- Ensure frontend URL matches exactly
- Clear browser cache

### API Returns 401 Unauthorized

- Token may have expired
- Clear localStorage and login again
- Check token format in headers

---

## 📝 Contributing

We welcome contributions! Please follow these steps:

1. **Fork the repository**
2. **Create a feature branch** (`git checkout -b feature/AmazingFeature`)
3. **Commit your changes** (`git commit -m 'Add AmazingFeature'`)
4. **Push to branch** (`git push origin feature/AmazingFeature`)
5. **Open a Pull Request**

### Contribution Guidelines

- Follow PEP 8 (Python) and ESLint (JavaScript) standards
- Write tests for new features
- Update documentation when needed
- Be respectful in all communications

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 👥 Authors

- **Aditya Nehare** - Initial work - [GitHub](https://github.com/yourusername)

---

## 🙏 Acknowledgments

- Django & Django REST Framework communities
- React & Vite communities
- Tailwind CSS for styling
- OpenAI for AI capabilities
- All contributors and testers

---

## 📞 Support

Have questions or issues? Please:

1. Check [TROUBLESHOOTING.md](./TROUBLESHOOTING.md)
2. Search existing [Issues](https://github.com/yourusername/TaskNova/issues)
3. Create a new issue with details
4. Join our [Discord Community](https://discord.gg/yourlink)

---

## 🗺 Roadmap

- [ ] Mobile app (React Native)
- [ ] Team collaboration features
- [ ] Advanced AI model integration
- [ ] Integrations (Google Calendar, Slack, etc.)
- [ ] Offline support
- [ ] Performance improvements
- [ ] Machine learning recommendations

---

<div align="center">

Made with ❤️ by the TaskNova Community

⭐ Star this repo if you find it helpful!

</div>
