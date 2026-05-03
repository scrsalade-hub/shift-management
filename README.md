# ShiftFlow

A full-stack shift tracking and payment management web application.

## Tech Stack

**Frontend:**
- Vite + React (JSX)
- Tailwind CSS
- Framer Motion (animations)
- Axios
- jsPDF + jspdf-autotable (PDF export)

**Backend:**
- Node.js + Express
- MongoDB + Mongoose
- JWT Authentication
- bcryptjs

## Project Structure

```
shiftflow/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── middleware/
│   │   └── auth.js
│   ├── models/
│   │   ├── User.js
│   │   └── Shift.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── shifts.js
│   │   └── users.js
│   ├── .env
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Filters.jsx
│   │   │   ├── Navbar.jsx
│   │   │   └── ShiftTable.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Records.jsx
│   │   │   ├── Register.jsx
│   │   │   └── Settings.jsx
│   │   ├── utils/
│   │   │   ├── api.js
│   │   │   └── pdfExport.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   └── vite.config.js
└── README.md
```

## Setup Instructions

### 1. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in the backend folder (already included):
```
PORT=5000
MONGODB_URL=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
NODE_ENV=development
```

Start the backend:
```bash
npm run dev
```

### 2. Frontend Setup

```bash
cd frontend
npm install
```

Create a `.env` file in the frontend folder (already included):
```
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:
```bash
npm run dev
```

### 3. Access the App

- Frontend: http://localhost:5173
- Backend API: http://localhost:5000

## Features

- **Authentication:** JWT-based register/login
- **Shift Management:** Start/end shifts with real-time duration tracking
- **Payment Tracking:** Mark shifts as paid (irreversible)
- **Editing:** Edit shift times with recalculation
- **PDF Export:** Professional PDF reports with signature line
- **Filtering:** Filter by status and date range
- **Weekly Summary:** Dashboard overview of weekly stats
- **Responsive:** Mobile-first design
- **Animations:** Framer Motion page transitions and micro-interactions

## API Endpoints

### Auth
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Shifts
- `GET /api/shifts` - Get all shifts (with filters)
- `GET /api/shifts/active` - Get active shift
- `POST /api/shifts/start` - Start new shift
- `PUT /api/shifts/end/:id` - End active shift
- `PUT /api/shifts/:id` - Update shift
- `PUT /api/shifts/:id/pay` - Mark as paid
- `DELETE /api/shifts/:id` - Delete shift
- `GET /api/shifts/summary/weekly` - Weekly summary
- `GET /api/shifts/stats/today` - Today's stats

### Users
- `GET /api/users/profile` - Get profile
- `PUT /api/users/profile` - Update profile
