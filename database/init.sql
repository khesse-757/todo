-- This file runs automatically when the PostgreSQL container first starts

-- Enable UUID extension (for generating unique IDs)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Todos table
CREATE TABLE todos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(500) NOT NULL,
    completed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for better query performance
CREATE INDEX idx_todos_user_id ON todos(user_id);
CREATE INDEX idx_todos_completed ON todos(completed);

-- Insert a test user for development
-- Password is 'password123' (we'll do proper hashing later)
INSERT INTO users (email, password_hash) 
VALUES ('test@example.com', 'temp_password_hash');

-- Insert some test todos for the test user
INSERT INTO todos (user_id, title, completed)
SELECT 
    id,
    'Learn React basics',
    FALSE
FROM users WHERE email = 'test@example.com';

INSERT INTO todos (user_id, title, completed)
SELECT 
    id,
    'Set up PostgreSQL',
    TRUE
FROM users WHERE email = 'test@example.com';

INSERT INTO todos (user_id, title, completed)
SELECT 
    id,
    'Build todo app',
    FALSE
FROM users WHERE email = 'test@example.com';