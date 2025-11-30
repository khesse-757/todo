# Todo App - Terminal Edition

A terminal-themed todo list application

**Live site:** Soon to be `todo.kahdev.me`

## Tech Stack

- **Frontend:** React with terminal aesthetic
- **Database:** PostgreSQL
- **Development:** Docker & Docker Compose
- **Deployment:** GitHub Pages + Supabase (planned)

## Local Development

### Prerequisites
- Docker Desktop installed and running
- Git

### Setup

1. Clone the repository:
```bash
git clone git@github.com:khesse-757/todo.git
cd todo
```

2. Copy environment template:
```bash
cp .env.example .env
```

3. Start the development environment:
```bash
docker compose up --build
```

4. Open your browser:
```
http://localhost:3000
```

### Database Access

Connect to the PostgreSQL database:
```bash
docker exec -it todo-db psql -U todo_user -d todo_app
```

Useful SQL commands:
```sql
\dt                    -- List tables
SELECT * FROM users;   -- View users
SELECT * FROM todos;   -- View todos
\q                     -- Exit
```

## Project Structure
```
todo/
├── frontend/           # React application
│   ├── src/           # React components and styles
│   ├── public/        # Static assets
│   └── Dockerfile     # Frontend container config
├── database/          # Database configuration
│   └── init.sql       # Database schema
├── docker-compose.yml # Container orchestration
└── .env.example       # Environment variables template
```

## Design Philosophy

Terminal-inspired aesthetic matching [kahdev.me](https://kahdev.me):
- Dark background: `#0d1117`
- Green accent: `#3fb950`
- Monospace font: Courier New
- ASCII art elements

## Learning Goals

This project is a hands-on exploration of:
- React fundamentals
- PostgreSQL database design
- Docker containerization
- Full-stack architecture
- Authentication systems (planned)
- Deployment workflows

## License

MIT