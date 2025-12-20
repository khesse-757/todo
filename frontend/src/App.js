import React from 'react';
import { AuthProvider, useAuth } from './AuthContext';
import AuthForm from './AuthForm';
import TodoList from './TodoList';
import './App.css';

const APP_VERSION = process.env.REACT_APP_VERSION || '0.0.0';

function AppContent() {
  const { isAuthenticated, loading } = useAuth();

  const asciiHeader = `
╔════════════════════════════════════╗
║         TODO.KAHDEV.ME             ║
║    Terminal Todo List v${APP_VERSION}       ║
╚════════════════════════════════════╝
`;

  if (loading) {
    return (
      <div className="App">
        <header className="terminal-header">
          <pre className="ascii-art">{asciiHeader}</pre>
        </header>
        <main className="terminal-content">
          <div className="loading-box">
            <p>Loading...</p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="App">
      <header className="terminal-header">
        <pre className="ascii-art">{asciiHeader}</pre>
      </header>

      <main className="terminal-content">
        {isAuthenticated ? <TodoList /> : <AuthForm />}
      </main>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;