# Todo App - Terminal Edition

A terminal-themed todo list application built as a learning project for full-stack development.

**Live site:** Coming soon at `todo.kahdev.me`

![Status](https://img.shields.io/badge/status-in%20development-yellow)

## Tech Stack

- **Frontend:** React with terminal aesthetic
- **Backend:** Express.js REST API
- **Database:** PostgreSQL
- **Development:** Docker & Docker Compose
- **Deployment:** GitHub Pages + Supabase (planned)

## Features

✅ **Implemented:**
- Full CRUD operations (Create, Read, Update, Delete todos)
- Terminal-inspired UI with ASCII art
- Docker-based development environment
- PostgreSQL database with proper schema
- REST API with Express.js
- Real-time updates in browser

🚧 **Planned:**
- User authentication (login/signup)
- User-specific todo lists
- Deploy to production (Supabase + GitHub Pages)
- Edit todo titles inline
- Due dates and priorities

## Local Development

### Prerequisites

- **Docker Desktop** installed and running ([Download here](https://www.docker.com/products/docker-desktop))
- **Git** for version control
- A terminal/command line

### Quick Start

1. **Clone the repository:**
```bash
git clone git@github.com:khesse-757/todo.git
cd todo
```

2. **Copy environment template:**
```bash
cp .env.example .env
```

3. **Start all services:**
```bash
docker compose up --build
```

This will start three containers:
- **Database** (PostgreSQL) on port `5432`
- **API** (Express) on port `4000`
- **Frontend** (React) on port `3000`

4. **Open your browser:**
```
http://localhost:3000
```

You should see the terminal-themed todo app with test data!

### Development Workflow

**Starting the app:**
```bash
docker compose up
```

**Stopping the app:**
Press `Ctrl + C` in the terminal, then:
```bash
docker compose down
```

**Rebuild after changes to Dockerfiles or package.json:**
```bash
docker compose up --build
```

**View logs for a specific service:**
```bash
docker logs todo-frontend
docker logs todo-api
docker logs todo-db
```

**Restart a specific service:**
```bash
docker compose restart frontend
docker compose restart api
```

### Database Access

**Connect to PostgreSQL:**
```bash
docker exec -it todo-db psql -U todo_user -d todo_app
```

**Useful PostgreSQL commands:**
```sql
-- List all tables
\dt

-- View table schema
\d users
\d todos

-- View all users
SELECT * FROM users;

-- View all todos
SELECT * FROM todos;

-- View todos with user information (JOIN)
SELECT users.email, todos.title, todos.completed 
FROM todos 
JOIN users ON todos.user_id = users.id;

-- Count todos by completion status
SELECT completed, COUNT(*) 
FROM todos 
GROUP BY completed;

-- Exit PostgreSQL
\q
```

**Reset database (deletes all data):**
```bash
docker compose down -v
docker compose up --build
```
This removes volumes and recreates the database from `database/init.sql`.

### API Testing

**Test API health:**
```bash
curl http://localhost:4000/api/health
```

**Get all todos for test user:**
```bash
curl http://localhost:4000/api/todos/2c3d6570-96fb-4a60-a2b4-11b28da57cb5
```

**Create a new todo:**
```bash
curl -X POST http://localhost:4000/api/todo \
  -H "Content-Type: application/json" \
  -d '{"userId":"2c3d6570-96fb-4a60-a2b4-11b28da57cb5","title":"Test from curl"}'
```

**Update a todo (replace TODO_ID):**
```bash
curl -X PUT http://localhost:4000/api/todos/TODO_ID \
  -H "Content-Type: application/json" \
  -d '{"completed":true}'
```

**Delete a todo (replace TODO_ID):**
```bash
curl -X DELETE http://localhost:4000/api/todos/TODO_ID
```

## Project Structure
```
todo/
├── frontend/              # React application
│   ├── src/
│   │   ├── App.js        # Main React component with CRUD logic
│   │   ├── App.css       # Terminal-themed styles
│   │   ├── index.js      # React entry point
│   │   └── index.css     # Global styles
│   ├── public/           # Static assets
│   ├── Dockerfile        # Frontend container config
│   └── package.json      # Frontend dependencies
│
├── api/                   # Express.js REST API
│   ├── server.js         # API routes and database queries
│   ├── Dockerfile        # API container config
│   └── package.json      # API dependencies
│
├── database/             # PostgreSQL configuration
│   ├── init.sql          # Database schema and test data
│   └── .env.example      # Database config template
│
├── docker-compose.yml    # Multi-container orchestration
├── .env.example          # Environment variables template
├── .gitignore            # Git ignore rules
└── README.md             # This file
```

## Design Philosophy

Terminal-inspired aesthetic matching [kahdev.me](https://kahdev.me):

- **Colors:**
  - Background: `#0d1117` (dark)
  - Accent: `#3fb950` (green)
  - Text: `#c9d1d9` (light gray)
  - Borders: `#30363d` (gray)
  
- **Typography:**
  - Font: Courier New (monospace)
  - ASCII art headers
  - Command-line inspired prompts

- **UI Elements:**
  - Table-based todo layout
  - Bracket-style buttons: `[✓]` `[DEL]`
  - Terminal prompt styling: `$ todo --list`

## Architecture
```
┌─────────────────────────────────────────┐
│  Browser (React)                        │
│  http://localhost:3000                  │
│  - User interface                       │
│  - State management                     │
└──────────────┬──────────────────────────┘
               │
               │ HTTP Requests (fetch)
               ↓
┌─────────────────────────────────────────┐
│  API Server (Express)                   │
│  http://localhost:4000                  │
│  - REST endpoints                       │
│  - Business logic                       │
└──────────────┬──────────────────────────┘
               │
               │ SQL Queries (pg)
               ↓
┌─────────────────────────────────────────┐
│  Database (PostgreSQL)                  │
│  localhost:5432                         │
│  - Data persistence                     │
│  - Relationships & constraints          │
└─────────────────────────────────────────┘
```

**Data Flow Example (Creating a Todo):**
1. User types todo in React input and clicks "ADD"
2. React sends POST request to `/api/todos`
3. Express API validates and inserts into PostgreSQL
4. PostgreSQL returns the created todo with ID
5. API responds with todo data
6. React updates state and re-renders UI

## Learning

This project is a hands-on exploration of:

- ✅ **React fundamentals** - Components, hooks (useState, useEffect), event handling
- ✅ **REST API design** - HTTP methods, endpoints, request/response cycle
- ✅ **PostgreSQL** - Schema design, relationships, SQL queries
- ✅ **Docker** - Containerization, multi-container apps, docker-compose
- ✅ **Full-stack architecture** - How frontend, API, and database connect
- 🚧 **Authentication** - User registration, login, session management (planned)
- 🚧 **Deployment** - Supabase backend, GitHub Pages frontend (planned)

## Common Issues

**Port already in use:**
```bash
# Find process using port 3000
lsof -ti:3000 | xargs kill -9

# Find process using port 4000
lsof -ti:4000 | xargs kill -9

# Find process using port 5432 (local PostgreSQL)
brew services stop postgresql  # macOS
```

**Docker daemon not running:**
- Open Docker Desktop and wait for it to start
- Look for whale icon in menu bar (macOS)

**Changes not reflecting:**
- React hot-reload should work automatically
- If not, rebuild: `docker compose up --build`

**Database connection errors:**
- Check all containers are running: `docker ps`
- View API logs: `docker logs todo-api`
- Verify `.env` file exists with correct credentials

## Status Checklist

- [x] Docker development environment
- [x] PostgreSQL database with schema
- [x] Express REST API with CRUD endpoints
- [x] React frontend with terminal theme
- [x] Full CRUD operations working
- [x] Database persistence
- [ ] User authentication system
- [ ] Edit todo titles inline
- [ ] Deploy API to Supabase
- [ ] Deploy frontend to GitHub Pages
- [ ] Configure subdomain (todo.kahdev.me)

## License

MIT
