import React, { useState, useEffect } from 'react';
import './App.css';

// Hardcoded test user ID (we'll add auth later)
const TEST_USER_ID = '2c3d6570-96fb-4a60-a2b4-11b28da57cb5';
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:4000/api';

function App() {
  const [todos, setTodos] = useState([]);
  const [newTodoTitle, setNewTodoTitle] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch todos on component mount
  useEffect(() => {
    fetchTodos();
  }, []);

  // Fetch all todos from API
  const fetchTodos = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/todos/${TEST_USER_ID}`);
      if (!response.ok) throw new Error('Failed to fetch todos');
      const data = await response.json();
      setTodos(data);
      setError(null);
    } catch (err) {
      setError(err.message);
      console.error('Error fetching todos:', err);
    } finally {
      setLoading(false);
    }
  };

  // Create new todo
  const handleAddTodo = async (e) => {
    e.preventDefault();
    if (!newTodoTitle.trim()) return;

    try {
      const response = await fetch(`${API_URL}/todos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: TEST_USER_ID,
          title: newTodoTitle.trim()
        })
      });

      if (!response.ok) throw new Error('Failed to create todo');
      
      const newTodo = await response.json();
      setTodos([newTodo, ...todos]); // Add to beginning
      setNewTodoTitle(''); // Clear input
    } catch (err) {
      setError(err.message);
      console.error('Error creating todo:', err);
    }
  };

  // Toggle todo completion
  const handleToggleTodo = async (todo) => {
    try {
      const response = await fetch(`${API_URL}/todos/${todo.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed: !todo.completed })
      });

      if (!response.ok) throw new Error('Failed to update todo');
      
      const updatedTodo = await response.json();
      setTodos(todos.map(t => t.id === todo.id ? updatedTodo : t));
    } catch (err) {
      setError(err.message);
      console.error('Error updating todo:', err);
    }
  };

  // Delete todo
  const handleDeleteTodo = async (todoId) => {
    try {
      const response = await fetch(`${API_URL}/todos/${todoId}`, {
        method: 'DELETE'
      });

      if (!response.ok) throw new Error('Failed to delete todo');
      
      setTodos(todos.filter(t => t.id !== todoId));
    } catch (err) {
      setError(err.message);
      console.error('Error deleting todo:', err);
    }
  };

  return (
    <div className="App">
      <header className="terminal-header">
        <pre className="ascii-art">
{`
╔════════════════════════════════════╗
║         TODO.KAHDEV.ME             ║
║    Terminal Todo List v0.2.0       ║
╚════════════════════════════════════╝
`}
        </pre>
      </header>
      
      <main className="terminal-content">
        <div className="terminal-prompt">
          <span className="prompt-symbol">$</span>
          <span className="prompt-text">todo --list</span>
        </div>

        {/* Error display */}
        {error && (
          <div className="error-box">
            <p>❌ Error: {error}</p>
          </div>
        )}

        {/* Add new todo form */}
        <form onSubmit={handleAddTodo} className="add-todo-form">
          <div className="terminal-prompt">
            <span className="prompt-symbol">$</span>
            <span className="prompt-text">todo --add</span>
          </div>
          <div className="input-group">
            <input
              type="text"
              value={newTodoTitle}
              onChange={(e) => setNewTodoTitle(e.target.value)}
              placeholder="Enter new todo..."
              className="todo-input"
            />
            <button type="submit" className="btn-add">ADD</button>
          </div>
        </form>

        {/* Loading state */}
        {loading ? (
          <div className="todo-output">
            <p>Loading todos...</p>
          </div>
        ) : (
          <>
            {/* Todos list */}
            <div className="todo-table">
              <div className="table-header">
                <span className="col-status">STATUS</span>
                <span className="col-title">TASK</span>
                <span className="col-actions">ACTIONS</span>
              </div>
              
              {todos.length === 0 ? (
                <div className="empty-state">
                  <p>No todos yet. Add one above!</p>
                </div>
              ) : (
                todos.map(todo => (
                  <div key={todo.id} className={`todo-row ${todo.completed ? 'completed' : ''}`}>
                    <span className="col-status">
                      <button 
                        onClick={() => handleToggleTodo(todo)}
                        className="btn-toggle"
                      >
                        {todo.completed ? '[✓]' : '[ ]'}
                      </button>
                    </span>
                    <span className="col-title">{todo.title}</span>
                    <span className="col-actions">
                      <button 
                        onClick={() => handleDeleteTodo(todo.id)}
                        className="btn-delete"
                      >
                        [DEL]
                      </button>
                    </span>
                  </div>
                ))
              )}
            </div>

            {/* Stats */}
            <div className="info-box">
              <p>Total: {todos.length} | Completed: {todos.filter(t => t.completed).length} | Pending: {todos.filter(t => !t.completed).length}</p>
            </div>
          </>
        )}
      </main>
    </div>
  );
}

export default App;