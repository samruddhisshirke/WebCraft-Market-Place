# ⚡ WebCraft Marketplace — MERN Full Stack App

A full-stack website request marketplace where **Vendors** post web project requests and **Developers** discover and accept them.

---

## 🗂️ Project Structure

```
app/
├── backend/                 # Express + Node.js API
│   ├── models/
│   │   ├── User.js          # User schema (vendor/developer)
│   │   └── Project.js       # Project schema
│   ├── routes/
│   │   ├── auth.js          # Register, Login, Update Profile
│   │   ├── projects.js      # CRUD + Accept project
│   │   └── developer.js     # Developer profile & projects
│   ├── server.js            # Entry point
│   ├── .env                 # Environment variables
│   └── Dockerfile
│
├── frontend/                # React + Tailwind CSS
│   ├── src/
│   │   ├── context/
│   │   │   └── AuthContext.jsx      # Auth state + localStorage
│   │   ├── services/
│   │   │   └── api.js               # Axios API calls
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── ProjectCard.jsx
│   │   │   ├── Toast.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── pages/
│   │   │   ├── HomePage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   ├── RegisterPage.jsx
│   │   │   ├── VendorDashboard.jsx
│   │   │   ├── PostProjectPage.jsx
│   │   │   ├── MarketplacePage.jsx
│   │   │   └── DeveloperProfile.jsx
│   │   ├── App.jsx
│   │   ├── index.js
│   │   └── index.css        # Glass morphism + background styles
│   └── Dockerfile
│
└── docker-compose.yml       # Full stack orchestration
```

---

## 🚀 Quick Start (Local Development)

### Prerequisites
- Node.js 18+
- MongoDB running locally (`mongod`) or MongoDB Atlas URI

### 1. Backend Setup

```bash
cd backend
npm install
# Edit .env if using Atlas:
# MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/website_marketplace
npm start
# → Server on http://localhost:5000
```

### 2. Frontend Setup

```bash
cd frontend
npm install
npm start
# → App on http://localhost:3000
```

---

## 🐳 Docker Compose (Full Stack)

```bash
# From /app root:
docker-compose up --build

# Frontend → http://localhost:3000
# Backend  → http://localhost:5000
# MongoDB  → localhost:27017
```

---

## 🔌 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register (name, email, password, role) |
| POST | `/api/auth/login` | Login (email, password) |
| PUT  | `/api/auth/profile/:userId` | Update profile |

### Projects
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET    | `/api/projects` | Get all projects (filter: status, search) |
| GET    | `/api/projects/:id` | Get single project |
| POST   | `/api/projects` | Create project (vendor) |
| GET    | `/api/projects/vendor/:vendorId` | Vendor's projects |
| PUT    | `/api/projects/:id/accept` | Developer accepts project |
| DELETE | `/api/projects/:id` | Delete project (vendor, open only) |

### Developer
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/developer/:id/projects` | Developer's accepted projects |
| GET | `/api/developer/:id/profile` | Full profile + stats |

---

## 👥 Roles & Features

### Vendor
- Register as Vendor
- Post projects with: title, description, features (contact form, gallery, store, blog), budget, timeline
- View all posted projects on dashboard
- See which developer accepted their project
- Delete open (unassigned) projects

### Developer
- Register as Developer
- Browse all open projects in the Marketplace
- Filter by status (open/assigned/all) and feature type
- Search by title/description
- Accept one-click project assignment
- Profile page with bio, skills, and all accepted projects
- Stats: total / in-progress / completed

---

## 🎨 Design System

- **Background**: Full-screen Unsplash photo with dark overlay + color gradients
- **Cards**: Glassmorphism (`backdrop-filter: blur`) with hover lift effects
- **Typography**: Playfair Display (headings) + DM Sans (body) + JetBrains Mono (code/tags)
- **Accent Color**: Warm amber `#f4a261`
- **Animations**: CSS keyframe slide-up/fade-in with stagger delays
- **Toasts**: Success / error notifications with auto-dismiss

---

## 🔒 Auth Notes

- Passwords hashed with `bcryptjs` (10 rounds)
- Sessions stored in `localStorage` as JSON (no JWT needed per spec)
- Protected routes redirect based on role
- No payments, chat, or reviews implemented

---

## 📦 Tech Stack

| Layer | Tech |
|-------|------|
| Database | MongoDB + Mongoose |
| Backend | Node.js + Express |
| Frontend | React 18 + React Router v6 |
| Styling | Tailwind CSS + Custom CSS |
| HTTP Client | Axios |
| Auth | bcryptjs + localStorage |
| Deployment | Docker + Docker Compose |
