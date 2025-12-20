# Todo App

A terminal-themed todo list application built as a full-stack learning project.

**Status:** In Development | **Version:** See [VERSION](VERSION) | **Releases:** [View Releases](https://github.com/khesse-757/todo/releases)

## Table of Contents

- [Tech Stack](#tech-stack)
- [Features](#features)
- [Documentation](#documentation)
- [Local Development](#local-development)
- [Testing](#testing)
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
| Testing         | Jest, Supertest, React Testing Library | Automated tests |
| Documentation   | JSDoc, Docdash     | Auto-generated API docs     |
| CI/CD           | GitHub Actions     | Automated testing and docs  |
| Deployment      | Supabase, GitHub Pages | Production hosting (planned) |

## Features

### Implemented

- User registration and login
- JWT-based authentication
- Password hashing with bcrypt
- Full CRUD operations for todos
- Inline editing of todo titles
- User-isolated todo lists
- Terminal-inspired UI with ASCII art
- Docker-based development environment
- PostgreSQL with proper schema design
- Persistent data storage via Docker volumes
- Automated testing (API and frontend)
- Auto-generated API documentation

### Planned

- Deploy API to Supabase
- Deploy frontend to GitHub Pages
- Configure subdomain (todo.kahdev.me)
- Due dates and priorities
- OAuth providers (Google, GitHub)

## Documentation

- **[API Documentation](api/docs/index.html)** - Auto-generated JSDoc reference
- **[Architecture](ARCHITECTURE.md)** - System design with Mermaid diagrams

To regenerate API documentation locally:
```bash
cd api
npm run docs
```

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

## Testing

### Run All Tests
```bash
# API tests
cd api
npm test

# Frontend tests
cd frontend
npm run test:ci
```

### Test Coverage
```bash
# API coverage
cd api
npm run test:coverage

# Frontend coverage
cd frontend
npm run test:ci
```

### Continuous Integration

Tests run automatically on:
- Push to `main` branch
- Pull requests targeting `main`

See [GitHub Actions](https://github.com/khesse-757/todo/actions) for test results.

## Project Structure
```
todo/
├── .github/
│   └── workflows/
│       ├── release.yml      # Auto-release on VERSION change
│       ├── test.yml         # Run tests on push/PR
│       └── docs.yml         # Generate API documentation
│
├── frontend/                 # React application
│   ├── src/
│   │   ├── __tests__/       # Frontend tests
│   │   ├── App.js           # Root component
│   │   ├── App.css          # Styles
│   │   ├── AuthContext.js   # Authentication state
│   │   ├── AuthForm.js      # Login/register forms
│   │   ├── TodoList.js      # Todo CRUD interface
│   │   ├── index.js         # Entry point
│   │   └── setupTests.js    # Test configuration
│   ├── public/
│   │   └── index.html       # HTML template
│   ├── Dockerfile
│   └── package.json
│
├── api/                      # Express REST API
│   ├── __tests__/           # API tests
│   ├── docs/                # Generated documentation
│   ├── app.js               # Express app module
│   ├── server.js            # Server entry point
│   ├── jsdoc.json           # Documentation config
│   ├── Dockerfile
│   └── package.json
│
├── database/
│   ├── init.sql             # Schema and seed data
│   └── .env.example
│
├── docker-compose.yml        # Container orchestration
├── .env.example              # Environment template
├── .gitignore
├── bump-version.sh           # Version management script
├── VERSION                   # Current version
├── LICENSE                   # MIT license
├── ARCHITECTURE.md           # Architecture documentation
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

For detailed architecture documentation with diagrams, see [ARCHITECTURE.md](ARCHITECTURE.md).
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