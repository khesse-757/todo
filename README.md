# Todo App

A terminal-themed todo list application built as a full-stack learning project.

**Status:** In Development | **Version:** See [VERSION](VERSION) | **Releases:** [View Releases](https://github.com/khesse-757/todo/releases)

**Live Site:** Coming soon at `todo.kahdev.me`

## Table of Contents

- [Tech Stack](#tech-stack)
- [Features](#features)
- [Local Development](#local-development)
- [Project Structure](#project-structure)
- [API Reference](#api-reference)
- [Architecture](#architecture)
- [Design Philosophy](#design-philosophy)

## Tech Stack

| Layer           | Technology         | Purpose                     |
|-----------------|--------------------|-----------------------------|
| Frontend        | React              | User interface              |
| Backend         | Express.js         | REST API                    |
| Database        | PostgreSQL         | Data persistence            |
| Auth            | JWT, bcrypt        | Authentication and security |
| Dev Environment | Docker Compose     | Container orchestration     |
| Deployment      | Supabase, GitHub Pages | Production hosting (planned) |

## Features

### Implemented

- User registration and login
- JWT-based authentication
- Password hashing with bcrypt
- Full CRUD operations for todos
- User-isolated todo lists
- Terminal-inspired UI with ASCII art
- Docker-based development environment
- PostgreSQL with proper schema design
- Persistent data storage via Docker volumes

### Planned

- Deploy API to Supabase
- Deploy frontend to GitHub Pages
- Configure subdomain (todo.kahdev.me)
- Edit todo titles inline
- Due dates and priorities
- OAuth providers (Google, GitHub)

## Local Development

### Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop) installed and running
- Git

### Quick Start

1. Clone the repository:
```bash
git clone git@github.com:khesse-757/todo.git
cd todo
```

2. Copy environment template:
```bash
cp .env.example .env
```

3. Start all services:
```bash
docker compose up --build
```

4. Open your browser to `http://localhost:3000`

### Services

| Service  | URL                   | Description       |
|----------|-----------------------|-------------------|
| Frontend | http://localhost:3000 | React application |
| API      | http://localhost:4000 | Express REST API  |
| Database | localhost:5432        | PostgreSQL        |

### Common Commands
```bash
# Start all services
docker compose up

# Start with rebuild
docker compose up --build

# Stop all services
docker compose down

# Stop and remove database volume (reset data)
docker compose down -v

# View logs for specific service
docker logs todo-frontend
docker logs todo-api
docker logs todo-db

# Restart specific service
docker compose restart frontend
docker compose restart api
```

### Database Access

Connect to PostgreSQL:
```bash
docker exec -it todo-db psql -U todo_user -d todo_app
```

Common queries:
```sql
-- List tables
\dt

-- View schema
\d users
\d todos

-- Query data
SELECT * FROM users;
SELECT * FROM todos;

-- Join query
SELECT users.email, todos.title, todos.completed 
FROM todos 
JOIN users ON todos.user_id = users.id;

-- Exit
\q
```

## Project Structure
```
todo/
├── frontend/                 # React application
│   ├── src/
│   │   ├── App.js           # Root component
│   │   ├── App.css          # Styles
│   │   ├── AuthContext.js   # Authentication state management
│   │   ├── AuthForm.js      # Login and register forms
│   │   ├── TodoList.js      # Todo CRUD interface
│   │   ├── index.js         # Entry point
│   │   └── index.css        # Global styles
│   ├── public/
│   │   └── index.html       # HTML template
│   ├── Dockerfile
│   └── package.json
│
├── api/                      # Express REST API
│   ├── server.js            # Routes and middleware
│   ├── Dockerfile
│   └── package.json
│
├── database/                 # PostgreSQL configuration
│   ├── init.sql             # Schema and seed data
│   └── .env.example
│
├── .github/
│   └── workflows/
│       └── release.yml      # Auto-release on version tags
│
├── docker-compose.yml        # Container orchestration
├── .env.example              # Environment template
├── .gitignore
├── VERSION                   # Current version
└── README.md
```

## API Reference

### Authentication

#### Register User
```
POST /api/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "minimum6chars"
}
```

#### Login
```
POST /api/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "minimum6chars"
}

Response:
{
  "token": "eyJhbG...",
  "user": { "id": "...", "email": "..." }
}
```

### Protected Endpoints

All todo endpoints require the Authorization header:
```
Authorization: Bearer <token>
```

#### Get Current User
```
GET /api/me
```

#### List Todos
```
GET /api/todos
```

#### Create Todo
```
POST /api/todos
Content-Type: application/json

{
  "title": "New todo item"
}
```

#### Update Todo
```
PUT /api/todos/:id
Content-Type: application/json

{
  "completed": true
}
```

#### Delete Todo
```
DELETE /api/todos/:id
```

#### Health Check
```
GET /api/health
```

## Architecture
```
┌─────────────────────────────────────────┐
│  Browser                                │
│  http://localhost:3000                  │
│  React (UI, State Management)           │
└──────────────┬──────────────────────────┘
               │
               │ HTTP with JWT Token
               │
┌──────────────▼──────────────────────────┐
│  API Server                             │
│  http://localhost:4000                  │
│  Express (Routes, Auth Middleware)      │
└──────────────┬──────────────────────────┘
               │
               │ SQL Queries
               │
┌──────────────▼──────────────────────────┐
│  Database                               │
│  localhost:5432                         │
│  PostgreSQL (Data, Relationships)       │
└─────────────────────────────────────────┘
```

### Authentication Flow

1. User submits credentials to `/api/login`
2. API verifies password hash with bcrypt
3. API creates JWT token containing user ID
4. Frontend stores token in localStorage
5. Frontend includes token in Authorization header
6. API middleware verifies token on protected routes
7. API extracts user ID from token for database queries

## Design Philosophy

Terminal-inspired aesthetic matching [kahdev.me](https://kahdev.me):

| Element    | Value                   |
|------------|-------------------------|
| Background | #0d1117 (dark)          |
| Accent     | #3fb950 (green)         |
| Text       | #c9d1d9 (light gray)    |
| Borders    | #30363d (gray)          |
| Font       | Courier New (monospace) |

## License

MIT