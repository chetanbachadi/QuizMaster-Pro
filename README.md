# QuizMaster Pro

A full-stack Quiz Application with role-based access (Admin/Student), real-time timer, analytics dashboard, and modern UI.

## Tech Stack

**Frontend:** React + Vite, Tailwind CSS, Framer Motion, Recharts, React Router DOM, Axios  
**Backend:** Node.js, Express.js, MongoDB + Mongoose, JWT, bcryptjs

---

## Project Structure

```
quiz-app/
├── backend/
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── adminController.js
│   │   ├── quizController.js
│   │   └── userController.js
│   ├── middleware/
│   │   └── auth.js          # JWT protect + adminOnly
│   ├── models/
│   │   ├── User.js
│   │   ├── Quiz.js
│   │   └── QuizAttempt.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── admin.js
│   │   ├── quiz.js
│   │   └── user.js
│   ├── utils/
│   │   └── seedAdmin.js
│   ├── .env
│   ├── package.json
│   └── server.js
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── admin/
    │   │   │   └── AdminLayout.jsx
    │   │   └── shared/
    │   │       └── LoadingScreen.jsx
    │   ├── context/
    │   │   └── AuthContext.jsx
    │   ├── pages/
    │   │   ├── auth/
    │   │   │   ├── LoginPage.jsx
    │   │   │   └── RegisterPage.jsx
    │   │   ├── admin/
    │   │   │   ├── AdminDashboard.jsx
    │   │   │   ├── AdminQuizzes.jsx
    │   │   │   ├── AdminQuizEditor.jsx
    │   │   │   └── AdminUsers.jsx
    │   │   └── user/
    │   │       ├── UserDashboard.jsx
    │   │       ├── QuizAttemptPage.jsx
    │   │       └── QuizResultPage.jsx
    │   ├── utils/
    │   │   └── api.js
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── .env
    ├── index.html
    ├── package.json
    ├── tailwind.config.js
    └── vite.config.js
```

---

## Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or MongoDB Atlas)

### 1. Clone & Setup Backend

```bash
cd backend
npm install
```

Edit `backend/.env`:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/quizapp
JWT_SECRET=your_super_secret_key_here
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

Start backend:
```bash
npm run dev   # development with nodemon
# or
npm start     # production
```

### 2. Setup Frontend

```bash
cd frontend
npm install
```

Edit `frontend/.env`:
```env
VITE_API_URL=http://localhost:5000/api
```

Start frontend:
```bash
npm run dev
```

Visit **http://localhost:5173**

---

## Default Admin Account

The admin is auto-created on first server start:

| Field | Value |
|-------|-------|
| Roll Number | `1001` |
| Password | `admin@1001` |

---

## API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register student |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/logout` | Logout (protected) |
| GET | `/api/auth/me` | Get current user |

### Admin (Admin only)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/dashboard` | Analytics |
| GET | `/api/admin/quizzes` | List all quizzes |
| POST | `/api/admin/quizzes` | Create quiz |
| GET | `/api/admin/quizzes/:id` | Get quiz (with answers) |
| PUT | `/api/admin/quizzes/:id` | Update quiz |
| DELETE | `/api/admin/quizzes/:id` | Delete quiz |
| GET | `/api/admin/users` | List all users |
| POST | `/api/admin/users/:userId/quizzes/:quizId/reset` | Re-enable attempt |
| DELETE | `/api/admin/users/:userId/quizzes/:quizId/attempt` | Delete attempt |

### Quiz (Students)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/quiz` | Get available quizzes |
| GET | `/api/quiz/:id` | Get quiz for attempt |
| POST | `/api/quiz/:id/start` | Start attempt |
| POST | `/api/quiz/:id/submit` | Submit answers |
| GET | `/api/quiz/:id/result` | Get result |

### User
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/user/dashboard` | Student dashboard |

---

## Features

### Student
- Register/Login with roll number
- View available quizzes with status
- Take quiz with countdown timer (auto-submits on timeout)
- Cannot retake after completion (admin can re-enable)
- View score, correct/incorrect answers after submission

### Admin
- Dashboard with analytics: total users, quizzes, attempts, scores, charts
- Create/edit/delete quizzes with questions, options, marks, timer
- Toggle quiz active/inactive
- View all students, their attempts, scores, time taken
- Re-enable quiz attempts per student
- Monitor online users

---

## Deployment (Vercel)

### Backend (as serverless or separate Node service)
1. Deploy backend to Railway/Render/Fly.io
2. Set environment variables in platform dashboard
3. Set `CLIENT_URL` to your Vercel frontend URL

### Frontend (Vercel)
1. Import frontend repo to Vercel
2. Set `VITE_API_URL` to your backend URL
3. Deploy

---

## Security
- Passwords hashed with bcryptjs (12 rounds)
- JWT tokens with 7-day expiry
- Role-based middleware (admin-only routes)
- CORS configured for specific origin
- Correct answers never sent to client during quiz attempt
