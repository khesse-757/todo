# Architecture

This document describes the technical architecture of the Todo App.

## System Overview

The application uses a three-tier architecture with containerized services for local development.
```mermaid
graph TB
    subgraph "Client"
        Browser[Web Browser]
    end

    subgraph "Docker Network"
        subgraph "Frontend Container"
            React[React App<br/>:3000]
        end

        subgraph "API Container"
            Express[Express API<br/>:4000]
        end

        subgraph "Database Container"
            PostgreSQL[(PostgreSQL<br/>:5432)]
        end
    end

    Browser -->|HTTP| React
    React -->|REST API| Express
    Express -->|SQL| PostgreSQL
```

## Authentication Flow

JWT-based authentication secures the API endpoints.
```mermaid
sequenceDiagram
    participant B as Browser
    participant R as React App
    participant A as Express API
    participant D as PostgreSQL

    Note over B,D: Registration
    B->>R: Submit registration form
    R->>A: POST /api/register
    A->>A: Hash password (bcrypt)
    A->>D: INSERT INTO users
    D-->>A: User created
    A-->>R: Success response
    R-->>B: Show login form

    Note over B,D: Login
    B->>R: Submit login form
    R->>A: POST /api/login
    A->>D: SELECT user by email
    D-->>A: User + password hash
    A->>A: Verify password (bcrypt)
    A->>A: Generate JWT token
    A-->>R: Token + user data
    R->>R: Store token in localStorage
    R-->>B: Show todo list

    Note over B,D: Authenticated Request
    B->>R: Add new todo
    R->>A: POST /api/todos<br/>Authorization: Bearer TOKEN
    A->>A: Verify JWT token
    A->>A: Extract userId from token
    A->>D: INSERT INTO todos
    D-->>A: Todo created
    A-->>R: Todo data
    R-->>B: Update UI
```

## Data Flow

### Create Todo
```mermaid
flowchart LR
    A[User types todo] --> B[Click ADD]
    B --> C[React handleAddTodo]
    C --> D[fetch POST /api/todos]
    D --> E[Express validates token]
    E --> F[Extract userId from JWT]
    F --> G[INSERT INTO todos]
    G --> H[Return new todo]
    H --> I[Update React state]
    I --> J[Re-render UI]
```

### Read Todos
```mermaid
flowchart LR
    A[Component mounts] --> B[useEffect triggers]
    B --> C[fetchTodos called]
    C --> D[fetch GET /api/todos]
    D --> E[Express validates token]
    E --> F[Extract userId from JWT]
    F --> G[SELECT FROM todos<br/>WHERE user_id = ?]
    G --> H[Return todos array]
    H --> I[setTodos state]
    I --> J[Render todo list]
```

## Database Schema
```mermaid
erDiagram
    USERS ||--o{ TODOS : has
    USERS {
        uuid id PK
        varchar email UK
        varchar password_hash
        timestamp created_at
        timestamp updated_at
    }
    TODOS {
        uuid id PK
        uuid user_id FK
        varchar title
        boolean completed
        timestamp created_at
        timestamp updated_at
    }
```

## Component Architecture

### React Component Tree
```mermaid
graph TD
    App[App]
    App --> AuthProvider[AuthProvider]
    AuthProvider --> AppContent[AppContent]
    AppContent --> |isAuthenticated=false| AuthForm[AuthForm]
    AppContent --> |isAuthenticated=true| TodoList[TodoList]

    AuthForm --> LoginForm[Login Form]
    AuthForm --> RegisterForm[Register Form]

    TodoList --> UserBar[User Bar]
    TodoList --> AddTodoForm[Add Todo Form]
    TodoList --> TodoTable[Todo Table]
    TodoList --> StatsBar[Stats Bar]

    TodoTable --> TodoRow1[TodoRow]
    TodoTable --> TodoRow2[TodoRow]
    TodoTable --> TodoRowN[TodoRow...]
```

### State Management
```mermaid
flowchart TD
    subgraph "AuthContext (Global)"
        user[user]
        token[token]
        loading[loading]
    end

    subgraph "TodoList (Local)"
        todos[todos]
        newTodoTitle[newTodoTitle]
        editingId[editingId]
        editingTitle[editingTitle]
        error[error]
    end

    subgraph "AuthForm (Local)"
        email[email]
        password[password]
        isLogin[isLogin]
        formError[error]
    end

    localStorage[(localStorage)] -->|on load| token
    token -->|on login| localStorage
```

## API Structure

### Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | /api/health | No | Health check |
| POST | /api/register | No | Create new user |
| POST | /api/login | No | Authenticate user |
| GET | /api/me | Yes | Get current user |
| GET | /api/todos | Yes | List user's todos |
| POST | /api/todos | Yes | Create todo |
| PUT | /api/todos/:id | Yes | Update todo |
| DELETE | /api/todos/:id | Yes | Delete todo |

### Request/Response Flow
```mermaid
flowchart TD
    Request[Incoming Request] --> CORS[CORS Middleware]
    CORS --> JSON[JSON Parser]
    JSON --> Route{Route Type}

    Route -->|Public| Handler[Route Handler]
    Route -->|Protected| Auth[authenticateToken]

    Auth -->|Invalid| Reject[401/403 Response]
    Auth -->|Valid| Handler

    Handler --> DB[(Database Query)]
    DB --> Response[JSON Response]
```

## Security

### Password Storage
```mermaid
flowchart LR
    subgraph "Registration"
        P1[Plain Password] --> B1[bcrypt.hash]
        B1 --> S1[salt rounds: 10]
        S1 --> H1[Password Hash]
        H1 --> DB1[(Store in DB)]
    end

    subgraph "Login"
        P2[Plain Password] --> B2[bcrypt.compare]
        DB2[(Hash from DB)] --> B2
        B2 --> R{Match?}
        R -->|Yes| T[Generate JWT]
        R -->|No| E[Reject]
    end
```

### JWT Token Structure
```mermaid
flowchart LR
    subgraph "JWT Token"
        Header[Header<br/>algorithm: HS256]
        Payload[Payload<br/>userId, email, exp]
        Signature[Signature<br/>HMAC-SHA256]
    end

    Header --> Encoded
    Payload --> Encoded
    Signature --> Encoded
    Encoded[Base64 Encoded Token]
```

## Docker Architecture

### Container Communication
```mermaid
graph LR
    subgraph "Host Machine"
        subgraph "Docker Network: todo-network"
            FE[todo-frontend<br/>:3000]
            API[todo-api<br/>:4000]
            DB[todo-db<br/>:5432]
        end

        VOL[(postgres-data<br/>volume)]
    end

    FE -->|HTTP| API
    API -->|TCP| DB
    DB --- VOL

    Browser[Browser] -->|localhost:3000| FE
    Terminal[Terminal] -->|localhost:4000| API
    PSQL[psql client] -->|localhost:5432| DB
```

### Startup Order
```mermaid
flowchart TD
    Start[docker compose up] --> DB[Start PostgreSQL]
    DB --> Health{Health Check}
    Health -->|Not Ready| Wait[Wait 10s]
    Wait --> Health
    Health -->|Ready| API[Start Express API]
    API --> FE[Start React App]
    FE --> Ready[All Services Running]
```

## File Structure
```
todo/
├── .github/
│   └── workflows/
│       └── release.yml          # Auto-release on VERSION change
│
├── frontend/                     # React application
│   ├── src/
│   │   ├── App.js               # Root component, routing
│   │   ├── App.css              # All styles
│   │   ├── AuthContext.js       # Auth state management
│   │   ├── AuthForm.js          # Login/register forms
│   │   ├── TodoList.js          # Main todo interface
│   │   ├── index.js             # Entry point
│   │   └── index.css            # Base styles
│   ├── public/
│   │   └── index.html           # HTML template
│   ├── Dockerfile               # Frontend container
│   └── package.json
│
├── api/                          # Express REST API
│   ├── server.js                # Routes, middleware, DB connection
│   ├── Dockerfile               # API container
│   └── package.json
│
├── database/
│   ├── init.sql                 # Schema, seed data
│   └── .env.example
│
├── docker-compose.yml           # Container orchestration
├── .env.example                 # Environment template
├── .gitignore
├── bump-version.sh              # Version management script
├── VERSION                      # Current version
├── LICENSE                      # MIT license
├── ARCHITECTURE.md              # This file
└── README.md                    # Project documentation
```

## Technology Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Frontend Framework | React | Industry standard, learning goal |
| State Management | Context API | Simple app, no Redux needed |
| Backend Framework | Express | Minimal, easy to understand |
| Database | PostgreSQL | SQL learning, Supabase compatible |
| Auth Strategy | JWT | Stateless, industry standard |
| Password Hashing | bcrypt | Industry standard, built-in salt |
| Containerization | Docker Compose | Consistent dev environment |
| Styling | Plain CSS | Learning focus, no framework overhead |