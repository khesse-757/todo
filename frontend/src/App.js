import React from 'react';
import './App.css';

function App() {
  return (
    <div className="App">
      <header className="terminal-header">
        <pre className="ascii-art">
{`
╔════════════════════════════════════╗
║         TODO.KAHDEV.ME             ║
║    Terminal Todo List v0.1.0       ║
╚════════════════════════════════════╝
`}
        </pre>
      </header>
      
      <main className="terminal-content">
        <div className="terminal-prompt">
          <span className="prompt-symbol">$</span>
          <span className="prompt-text">todo --list</span>
        </div>
        
        <div className="todo-output">
          <p>Database connection: <span className="status-pending">PENDING</span></p>
          <p>React app: <span className="status-success">RUNNING</span></p>
          <p>Docker: <span className="status-success">ACTIVE</span></p>
        </div>

        <div className="info-box">
          <p>✓ React development server is running</p>
          <p>✓ Terminal aesthetic loaded</p>
          <p>→ Next: Connect to PostgreSQL database</p>
        </div>
      </main>
    </div>
  );
}

export default App;