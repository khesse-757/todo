import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from './AuthContext';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:4000/api';

function TodoList() {
  const [todos, setTodos] = useState([]);
  const [newTodoTitle, setNewTodoTitle] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [editingTitle, setEditingTitle] = useState('');
  const editInputRef = useRef(null);

  const { authFetch, logout, user } = useAuth();

  useEffect(() => {
    fetchTodos();
  }, []);

  // Focus input when editing starts
  useEffect(() => {
    if (editingId && editInputRef.current) {
      editInputRef.current.focus();
      editInputRef.current.select();
    }
  }, [editingId]);

  const fetchTodos = async () => {
    try {
      setLoading(true);
      const response = await authFetch(`${API_URL}/todos`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch todos');
      }
      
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

  const handleAddTodo = async (e) => {
    e.preventDefault();
    if (!newTodoTitle.trim()) return;

    try {
      const response = await authFetch(`${API_URL}/todos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: newTodoTitle.trim() })
      });

      if (!response.ok) {
        throw new Error('Failed to create todo');
      }

      const newTodo = await response.json();
      setTodos([newTodo, ...todos]);
      setNewTodoTitle('');
    } catch (err) {
      setError(err.message);
      console.error('Error creating todo:', err);
    }
  };

  const handleToggleTodo = async (todo) => {
    try {
      const response = await authFetch(`${API_URL}/todos/${todo.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed: !todo.completed })
      });

      if (!response.ok) {
        throw new Error('Failed to update todo');
      }

      const updatedTodo = await response.json();
      setTodos(todos.map(t => t.id === todo.id ? updatedTodo : t));
    } catch (err) {
      setError(err.message);
      console.error('Error updating todo:', err);
    }
  };

  const handleDeleteTodo = async (todoId) => {
    try {
      const response = await authFetch(`${API_URL}/todos/${todoId}`, {
        method: 'DELETE'
      });

      if (!response.ok) {
        throw new Error('Failed to delete todo');
      }

      setTodos(todos.filter(t => t.id !== todoId));
    } catch (err) {
      setError(err.message);
      console.error('Error deleting todo:', err);
    }
  };

  const startEditing = (todo) => {
    setEditingId(todo.id);
    setEditingTitle(todo.title);
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditingTitle('');
  };

  const saveEditing = async (todoId) => {
    if (!editingTitle.trim()) {
      cancelEditing();
      return;
    }

    // Find original todo to check if title changed
    const originalTodo = todos.find(t => t.id === todoId);
    if (originalTodo.title === editingTitle.trim()) {
      cancelEditing();
      return;
    }

    try {
      const response = await authFetch(`${API_URL}/todos/${todoId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: editingTitle.trim() })
      });

      if (!response.ok) {
        throw new Error('Failed to update todo');
      }

      const updatedTodo = await response.json();
      setTodos(todos.map(t => t.id === todoId ? updatedTodo : t));
      cancelEditing();
    } catch (err) {
      setError(err.message);
      console.error('Error updating todo:', err);
    }
  };

  const handleEditKeyDown = (e, todoId) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      saveEditing(todoId);
    } else if (e.key === 'Escape') {
      cancelEditing();
    }
  };

  return (
    <div className="todo-container">
      {/* User info and logout */}
      <div className="user-bar">
        <span className="user-email">{user?.email}</span>
        <button onClick={logout} className="btn-logout">[LOGOUT]</button>
      </div>

      {/* Error display */}
      {error && (
        <div className="error-box">
          <p>Error: {error}</p>
        </div>
      )}

      {/* Add new todo form */}
      <form onSubmit={handleAddTodo} className="add-todo-form">
        <input
          type="text"
          value={newTodoTitle}
          onChange={(e) => setNewTodoTitle(e.target.value)}
          placeholder="Add a new todo..."
          className="todo-input"
        />
        <button type="submit" className="btn-add">ADD</button>
      </form>

      {/* Loading state */}
      {loading ? (
        <div className="todo-output">
          <p>Loading...</p>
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
                  <span className="col-title">
                    {editingId === todo.id ? (
                      <input
                        ref={editInputRef}
                        type="text"
                        value={editingTitle}
                        onChange={(e) => setEditingTitle(e.target.value)}
                        onBlur={() => saveEditing(todo.id)}
                        onKeyDown={(e) => handleEditKeyDown(e, todo.id)}
                        className="edit-input"
                      />
                    ) : (
                      <span 
                        className="title-text"
                        onDoubleClick={() => startEditing(todo)}
                        title="Double-click to edit"
                      >
                        {todo.title}
                      </span>
                    )}
                  </span>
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
          <div className="stats-bar">
            <span>Total: {todos.length}</span>
            <span>Completed: {todos.filter(t => t.completed).length}</span>
            <span>Pending: {todos.filter(t => !t.completed).length}</span>
          </div>
        </>
      )}
    </div>
  );
}

export default TodoList;