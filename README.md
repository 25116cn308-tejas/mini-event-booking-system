# EventSphere — Mini Event Booking System

![React](https://img.shields.io/badge/Frontend-React%2018%20%2B%20Vite-61DAFB?logo=react&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Styling-Tailwind%20CSS%203-06B6D4?logo=tailwindcss&logoColor=white)
![Node.js](https://img.shields.io/badge/Backend-Node.js%20%2B%20Express-339933?logo=node.js&logoColor=white)
![MongoDB](https://img.shields.io/badge/Database-MongoDB%20%2B%20Mongoose-47A248?logo=mongodb&logoColor=white)
![JWT Auth](https://img.shields.io/badge/Auth-JWT%20%2B%20bcrypt-000000?logo=jsonwebtokens&logoColor=white)

**EventSphere** is a full-stack **MERN (MongoDB, Express.js, React, Node.js)** Mini Event Booking System where users can browse upcoming events, check live seat availability, register or sign in, reserve seats without overbooking, and view their bookings, while administrators can publish and monitor events from an Admin Dashboard.

---

## Live Website

- **Live Frontend:** `https://your-frontend-url.example.com` *(Replace with your deployed frontend URL)*
- **Live Backend API:** `https://your-backend-url.example.com/api/health` *(Replace with your deployed backend URL)*

---

## Table of Contents

- [Project Overview & Purpose](#project-overview--purpose)
- [Key Features](#key-features)
- [Technologies Used](#technologies-used)
- [Project Folder Structure](#project-folder-structure)
- [Prerequisites](#prerequisites)
- [Step-by-Step Installation](#step-by-step-installation)
- [Environment Variables](#environment-variables)
- [Database Setup & Connection](#database-setup--connection)
- [Running Locally](#running-locally)
- [API Endpoints](#api-endpoints)
- [Screenshots](#screenshots)
- [Deployment Instructions](#deployment-instructions)
- [Author & Project Information](#author--project-information)

---

## Project Overview & Purpose

Booking seats for workshops, meetups, and conferences requires accurate seat counts and reliable duplicate-booking checks—especially when multiple users try to reserve the last seat at the same time.

EventSphere solves this with a clean, beginner-friendly full-stack architecture:
- **Public event discovery** with search and real-time seat status badges (`Available`, `Almost Full`, `Housefull`).
- **Role-based authentication** (`user` and `admin`) using JSON Web Tokens (`JWT`) and `bcrypt` password hashing.
- **Concurrency-safe seat booking** using MongoDB atomic updates (`findOneAndUpdate` with `availableSeats > 0`) and a partial unique index to prevent double bookings even under simultaneous requests.

---

## Key Features

### User & Authentication
- **User Registration & Login:** Validates name, email format, and password length (minimum 6 characters), hashes passwords with `bcrypt`, and issues signed JWTs.
- **Session Verification:** Persists the JWT in `localStorage` and verifies the active session against `GET /api/auth/me` on startup.
- **Role-Based Access Control:** Public signups always receive the `user` role. Protected frontend routes (`ProtectedRoute`, `AdminRoute`) and backend middleware (`protect`, `adminOnly`) guard private and admin endpoints.

### Events & Seat Booking
- **Browse & Search Events:** Public home page (`GET /api/events`) displays responsive event cards with date, location, remaining seats, loading skeletons, empty states, and search by title or city.
- **Event Details View:** Displays full description, organizer name, seat-occupancy progress bar, and live booking feedback (`/events/:id`).
- **Atomic Seat Booking:** `POST /api/bookings` checks if the user already has a confirmed booking (`409` if duplicate), atomically decrements `availableSeats` by `1`, returns `"Housefull"` (`400`) when no seats remain, and rolls back the seat count if booking creation fails.
- **My Bookings:** Logged-in users can view all of their bookings (`GET /api/bookings/my-bookings`) with populated event details and booking status (`confirmed` / `cancelled`).

### Admin Dashboard
- **Admin-Only Event Creation:** Administrators can publish new events (`POST /api/events`) with title, description, date/time, location, and total seat capacity.
- **Live Capacity Overview:** Displays active event count, total capacity, available seats, and a managed events table linking to each event's detail page.

---

## Technologies Used

### Frontend (`frontend/`)
- **React 18** (`react`, `react-dom`) — Component-based UI
- **Vite 6** (`vite`, `@vitejs/plugin-react`) — Fast development server and bundler
- **Tailwind CSS 3** (`tailwindcss`, `postcss`, `autoprefixer`) — Utility-first responsive styling
- **React Router DOM 6** (`react-router-dom`) — Client-side routing and protected route guards
- **Axios** (`axios`) — HTTP client with request/response interceptors

### Backend (`backend/`)
- **Node.js (ES Modules)** — JavaScript runtime (`"type": "module"`)
- **Express.js 4** (`express`) — REST API routing and middleware
- **Mongoose 8** (`mongoose`) — MongoDB ODM schemas, validation, and atomic queries
- **bcrypt** (`bcrypt`) — Secure password hashing
- **JSON Web Token** (`jsonwebtoken`) — Stateless authentication tokens
- **CORS** (`cors`) — Cross-origin resource sharing for the React frontend
- **dotenv** (`dotenv`) — Environment variable loading
- **Nodemon** (`nodemon`) — Auto-restarting dev server

### Database
- **MongoDB** — Local MongoDB server or MongoDB Atlas

---

## Project Folder Structure

```text
mini event booking system/
├── README.md
├── backend/
│   ├── config/
│   │   └── db.js                  # MongoDB connection via Mongoose
│   ├── controllers/
│   │   ├── authController.js      # registerUser, loginUser, getMe
│   │   ├── bookingController.js   # bookEvent (atomic), getMyBookings
│   │   └── eventController.js     # createEvent, getAllEvents, getEventById
│   ├── middleware/
│   │   └── authMiddleware.js      # protect, authorizeRoles, adminOnly
│   ├── models/
│   │   ├── Booking.js             # Booking schema + unique confirmed index
│   │   ├── Event.js               # Event schema + seat validation
│   │   └── User.js                # User schema + role enum
│   ├── routes/
│   │   ├── authRoutes.js          # /api/auth routes
│   │   ├── bookingRoutes.js       # /api/bookings routes
│   │   └── eventRoutes.js         # /api/events routes
│   ├── utils/
│   │   └── generateToken.js       # JWT signing helper
│   ├── .env.example               # Safe backend environment template
│   ├── .gitignore
│   ├── package.json
│   └── server.js                  # Express app entry point
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── Layout.jsx         # Shared page shell (Navbar + main + Footer)
    │   │   └── Navbar.jsx         # Responsive auth-aware navigation bar
    │   ├── context/
    │   │   └── AuthContext.jsx    # Auth state, login, register, logout, /me check
    │   ├── pages/
    │   │   ├── AdminDashboard.jsx # Admin event creation & capacity overview
    │   │   ├── EventDetails.jsx   # Single event view & seat booking action
    │   │   ├── Home.jsx           # Public event grid & search
    │   │   ├── Login.jsx          # Sign-in page
    │   │   ├── MyBookings.jsx     # Logged-in user's bookings list
    │   │   └── Register.jsx       # Sign-up page
    │   ├── services/
    │   │   └── api.js             # Axios instance, interceptors & API helpers
    │   ├── App.jsx                # Routes & ProtectedRoute / AdminRoute guards
    │   ├── index.css              # Tailwind CSS directives
    │   └── main.jsx               # React entry point with BrowserRouter & AuthProvider
    ├── .env.example               # Safe frontend environment template
    ├── .gitignore
    ├── index.html
    ├── package.json
    ├── postcss.config.js
    ├── tailwind.config.js
    └── vite.config.js
```

---

## Prerequisites

Make sure the following are installed on your machine before starting:

- **Node.js** `v18.0.0` or higher (project verified on Node `v18.19.1`)
- **npm** `v9.0.0` or higher
- **MongoDB** (either a local MongoDB Community Server running on port `27017` or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster)

Check your installed versions:

```bash
node -v
npm -v
```

---

## Step-by-Step Installation

1. **Navigate to the project root folder:**

   ```bash
   cd "mini event booking system"
   ```

2. **Install backend dependencies:**

   ```bash
   cd backend
   npm install
   ```

3. **Create the backend `.env` file from the example template:**

   ```bash
   cp .env.example .env
   ```

   Open `backend/.env` and replace `JWT_SECRET` (and `MONGO_URI` if using Atlas) with your own values.

4. **Install frontend dependencies:**

   ```bash
   cd ../frontend
   npm install
   ```

5. *(Optional)* **Create a frontend `.env` file if your backend runs on a non-default URL:**

   ```bash
   cp .env.example .env
   ```

---

## Environment Variables

> Never commit `.env` files or expose real secrets (`JWT_SECRET`, database passwords) in Git. Both `backend/.gitignore` and `frontend/.gitignore` already ignore `.env`.

### Backend (`backend/.env.example`)

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/mini_event_booking
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

| Variable | Description | Example / Default |
|---|---|---|
| `PORT` | Port number for the Express server | `5000` |
| `MONGO_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/mini_event_booking` |
| `JWT_SECRET` | Secret key used to sign and verify JWTs (use a long random string) | `your_jwt_secret_key_here` |
| `JWT_EXPIRES_IN` | Token expiration duration | `7d` |
| `CLIENT_URL` | Allowed frontend origin(s) for CORS (comma-separated for multiple) | `http://localhost:5173` |

### Frontend (`frontend/.env.example`)

```env
VITE_API_URL=http://localhost:5000/api
```

| Variable | Description | Default |
|---|---|---|
| `VITE_API_URL` | Base URL of the backend REST API | `http://localhost:5000/api` |

---

## Database Setup & Connection

### Option A: Local MongoDB
1. Start your local MongoDB service (`mongod`).
2. Keep the default connection string in `backend/.env`:
   ```env
   MONGO_URI=mongodb://127.0.0.1:27017/mini_event_booking
   ```

### Option B: MongoDB Atlas (Cloud)
1. Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/atlas), add a database user, and allow your IP address in Network Access.
2. Copy your connection string into `backend/.env`:
   ```env
   MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>/mini_event_booking?retryWrites=true&w=majority
   ```

### Collections Created Automatically by Mongoose
- **`users`**: `name`, `email` (unique), `password` (bcrypt-hashed, `select: false`), `role` (`'user'` | `'admin'`).
- **`events`**: `title`, `description`, `date`, `location`, `totalSeats`, `availableSeats`, `createdBy` (`User` ref).
- **`bookings`**: `userId` (`User` ref), `eventId` (`Event` ref), `bookingDate`, `status` (`'confirmed'` | `'cancelled'`), with a partial unique index on `{ userId: 1, eventId: 1 }` where `status === 'confirmed'`.

### Creating an Admin Account
For security, public registration (`POST /api/auth/register`) always creates accounts with `role: "user"`. To test the Admin Dashboard locally:
1. Register a normal account through the UI (`/register`).
2. Update that user's `role` to `"admin"` in MongoDB (via MongoDB Compass or `mongosh`):
   ```javascript
   use mini_event_booking
   db.users.updateOne({ email: "your-email@example.com" }, { $set: { role: "admin" } })
   ```
3. Refresh the browser (or log in again) — the **Admin** link will appear in the navigation bar.

---

## Running Locally

Open **two terminals** from the project root:

**Terminal 1 — Start the Backend:**
```bash
cd backend
npm run dev
```
You should see:
```text
MongoDB Connected: 127.0.0.1
Server running on port 5000
```
*(For production mode without `nodemon`, use `npm start`.)*

**Terminal 2 — Start the Frontend:**
```bash
cd frontend
npm run dev
```
Then open **`http://localhost:5173`** in your browser.

**Other Frontend Scripts (`frontend/`):**
- `npm run build` — Creates an optimized production bundle in `frontend/dist/`.
- `npm run preview` — Previews the built `dist/` bundle locally.

---

## API Endpoints

Base URL: `http://localhost:5000/api`

Protected routes require the header: `Authorization: Bearer <your_jwt_token>`

### Health Check
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/health` | Public | Verifies that the Express API is running |

### Authentication (`/api/auth`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Registers a new user (`name`, `email`, `password`) and returns JWT + safe user |
| `POST` | `/api/auth/login` | Public | Authenticates user (`email`, `password`) and returns JWT + safe user |
| `GET` | `/api/auth/me` | Private | Returns the currently logged-in user's profile |

### Events (`/api/events`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/events` | Public | Fetches all events sorted by date (supports `?onlyAvailable=true`) |
| `GET` | `/api/events/:id` | Public | Fetches a single event by MongoDB ID |
| `POST` | `/api/events` | Private (Admin) | Creates a new event (`title`, `description`, `date`, `location`, `totalSeats`) |

### Bookings (`/api/bookings`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/bookings` | Private | Books 1 seat for `{ eventId }` using atomic seat decrement |
| `POST` | `/api/bookings/:eventId` | Private | Alternate route to book 1 seat using `:eventId` in the URL |
| `GET` | `/api/bookings/my-bookings` | Private | Fetches the logged-in user's bookings with populated event details |
| `GET` | `/api/bookings` | Private | Alias returning the logged-in user's bookings |

---

## Screenshots

*Add screenshots in a `docs/` or `screenshots/` folder and update the paths below when ready:*

| Page | Preview |
|---|---|
| **Home (Events Grid & Search)** | `![Home Page](screenshots/home.png)` *(Placeholder)* |
| **Event Details & Seat Booking** | `![Event Details](screenshots/event-details.png)` *(Placeholder)* |
| **Login & Register** | `![Auth Pages](screenshots/login.png)` *(Placeholder)* |
| **My Bookings** | `![My Bookings](screenshots/my-bookings.png)` *(Placeholder)* |
| **Admin Dashboard** | `![Admin Dashboard](screenshots/admin-dashboard.png)` *(Placeholder)* |

---

## Deployment Instructions

### 1. Deploy Backend (Render / Railway / VPS)
1. Create a new Web Service pointing to your repository with the **Root Directory** set to `backend`.
2. Set the **Build Command** to `npm install` and **Start Command** to `npm start`.
3. Add the following environment variables in your host's dashboard:
   - `PORT` (provided automatically by most platforms, or `5000`)
   - `MONGO_URI` (your MongoDB Atlas connection string)
   - `JWT_SECRET` (a strong, unique secret string)
   - `JWT_EXPIRES_IN=7d`
   - `CLIENT_URL` (your deployed frontend URL, e.g. `https://your-app.vercel.app`)

### 2. Deploy Frontend (Vercel / Netlify)
1. Import your repository with the **Root Directory** set to `frontend`.
2. Set the **Build Command** to `npm run build` and **Output Directory** to `dist`.
3. Add the environment variable:
   - `VITE_API_URL=https://your-backend-url.example.com/api`
4. Configure single-page app (SPA) rewrites so client-side routes (`/events/:id`, `/my-bookings`, `/admin`) serve `index.html` on refresh.

---

## Author & Project Information

- **Project:** EventSphere — Mini Event Booking System (MERN Stack)
- **Author:** *Your Name* *(Update with your name, GitHub profile, and contact email)*
- **GitHub:** `https://github.com/your-username/mini-event-booking-system`
- **License:** ISC / MIT *(Add a `LICENSE` file if distributing publicly)*
