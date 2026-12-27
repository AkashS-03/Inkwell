# Inkwell — Full-Stack Blog Platform with Comments

A clean, modern, beginner-friendly full-stack Blog Platform built with **React, TypeScript, Tailwind CSS, Node.js, Express.js, PostgreSQL**, and **JWT authentication**. Users can register, log in, publish, edit, and delete their own blog posts, and join the conversation through comments.

## Live Demo

- **Frontend (Vercel):** _Coming soon — add your deployed Vercel URL here_
- **Backend API (Render):** _Coming soon — add your deployed Render URL here_

## Features

- **Authentication:** User registration, login, session persistence, and logout using JWT and `bcryptjs` password hashing.
- **Blog Posts CRUD:** Anyone can browse and read posts; signed-in users can create posts and edit or delete only their own posts.
- **Comments:** Readers can view comments under every post; signed-in users can add comments and delete their own comments.
- **Responsive Design:** Clean editorial UI built with Tailwind CSS that works smoothly on desktop and mobile screens.
- **Validation & Error Handling:** Client-side and server-side form validation with clear error states.
- **Production Ready:** Supports `DATABASE_URL` with SSL (for Neon PostgreSQL), multi-origin CORS configuration, and Vercel SPA routing.

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18, TypeScript, Tailwind CSS v4, Vite, React Router |
| Backend | Node.js, Express.js |
| Database | PostgreSQL (`pg`) |
| Authentication | JWT (`jsonwebtoken`), `bcryptjs` |
| Deployment | Vercel (Frontend), Render (Backend), Neon (PostgreSQL) |

## Screenshots

> Replace these placeholders with screenshots of your deployed app (for example, store them in a `docs/screenshots/` folder).

| Homepage | Post Detail & Comments | Create Post |
|----------|------------------------|-------------|
| _Add screenshot here_ | _Add screenshot here_ | _Add screenshot here_ |

## Project Structure

```text
Blog/
├── backend/
│   ├── src/
│   │   ├── config/db.js          # PostgreSQL pool (DATABASE_URL or local DB_* vars)
│   │   ├── db/schema.sql         # SQL schema (users, posts, comments)
│   │   ├── db/initDb.js          # Script to initialize database tables
│   │   ├── middleware/auth.js    # JWT verification middleware
│   │   ├── routes/auth.js        # Auth REST endpoints
│   │   ├── routes/posts.js       # Posts CRUD REST endpoints
│   │   ├── routes/comments.js    # Comments REST endpoints
│   │   └── server.js             # Express app entry point & CORS config
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/           # Navbar, BlogCard, ProtectedRoute
│   │   ├── context/              # AuthContext (user session state)
│   │   ├── pages/                # Home, PostDetail, CreatePost, EditPost, Login, Register
│   │   ├── services/api.ts       # REST API helper functions
│   │   ├── types.ts              # Shared TypeScript types
│   │   └── App.tsx               # App layout and routes
│   ├── .env.example
│   ├── vercel.json               # SPA rewrite rule for React Router on Vercel
│   └── package.json
├── .gitignore
└── README.md
```

## Local Setup & Installation

### Prerequisites

- **Node.js** v18 or newer and **npm**
- **PostgreSQL** (local install, Docker, or a free Neon database)

### 1. Set up PostgreSQL

Create a database named `blog_platform`.

**Option A — Local PostgreSQL (`psql`):**
```sql
CREATE DATABASE blog_platform;
```

**Option B — Docker:**
```bash
docker run --name blog-postgres -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=blog_platform -p 5432:5432 -d postgres:16
```

**Option C — Neon (Cloud PostgreSQL):**
Create a free project on [Neon](https://neon.tech) and copy the connection string for `DATABASE_URL`.

### 2. Configure and Run the Backend

```bash
cd backend
npm install
```

Copy `.env.example` to `.env`:
```bash
# macOS / Linux
cp .env.example .env

# Windows (PowerShell)
Copy-Item .env.example .env
```

Edit `backend/.env` with your PostgreSQL credentials (or `DATABASE_URL`) and a strong `JWT_SECRET`.

Initialize the database tables:
```bash
npm run db:init
```

Start the backend server:
```bash
npm run dev
```
The API will run at `http://localhost:5000`. Verify with `http://localhost:5000/api/health`.

### 3. Configure and Run the Frontend

Open a second terminal:
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173`. *(Optional: copy `frontend/.env.example` to `frontend/.env` to override `VITE_API_URL`.)*

> **Windows PowerShell note:** If `npm` fails with an execution policy error for `npm.ps1`, use `npm.cmd` (e.g. `npm.cmd install`, `npm.cmd run dev`).

## Deployment Guide

### 1. Database — Neon (PostgreSQL)
1. Create a project in [Neon](https://neon.tech).
2. Copy the PostgreSQL connection string (`postgresql://...?sslmode=require`).
3. Run `backend/src/db/schema.sql` in the Neon **SQL Editor** (or run `DATABASE_URL="<your-url>" npm run db:init` locally).

### 2. Backend — Render
1. Push this repository to GitHub.
2. Create a new **Web Service** on [Render](https://render.com) connected to your repo.
3. Configure the service:
   - **Root Directory:** `backend`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/api/health`
4. Add **Environment Variables** in Render:
   - `DATABASE_URL` = your Neon connection string
   - `JWT_SECRET` = a long random secret string (e.g. generated with `openssl rand -hex 32`)
   - `JWT_EXPIRES_IN` = `7d`
   - `CLIENT_URL` = your deployed Vercel URL (e.g. `https://your-app.vercel.app`)

### 3. Frontend — Vercel
1. Import the same GitHub repository in [Vercel](https://vercel.com).
2. Configure the project:
   - **Root Directory:** `frontend`
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Add **Environment Variable** in Vercel:
   - `VITE_API_URL` = `https://<your-render-service>.onrender.com/api`
4. Deploy. `frontend/vercel.json` handles client-side route refreshes automatically.
5. After getting the final Vercel URL, make sure it matches `CLIENT_URL` in Render (redeploy Render if updated).

## REST API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/api/health` | Public | Health check |
| `POST` | `/api/auth/register` | Public | Register a new user |
| `POST` | `/api/auth/login` | Public | Log in and receive a JWT |
| `GET` | `/api/auth/me` | Required | Get the logged-in user |
| `GET` | `/api/posts` | Public | List all blog posts |
| `GET` | `/api/posts/:id` | Public | Get a single blog post |
| `POST` | `/api/posts` | Required | Create a new blog post |
| `PUT` | `/api/posts/:id` | Author only | Update your own blog post |
| `DELETE` | `/api/posts/:id` | Author only | Delete your own blog post |
| `GET` | `/api/posts/:postId/comments` | Public | List comments for a post |
| `POST` | `/api/posts/:postId/comments` | Required | Add a comment to a post |
| `DELETE` | `/api/comments/:id` | Author only | Delete your own comment |

## Database Schema

- **`users`** — `id`, `name`, `email` (unique), `password_hash`, `created_at`
- **`posts`** — `id`, `title`, `description`, `content`, `author_id` (FK → `users.id`), `created_at`, `updated_at`
- **`comments`** — `id`, `content`, `post_id` (FK → `posts.id`), `author_id` (FK → `users.id`), `created_at`

## Security Notes

- Never commit `.env` files, database passwords, or JWT secrets.
- Always generate a strong, unique `JWT_SECRET` for production.
- Configure `CLIENT_URL` to match only your trusted frontend origin(s).
