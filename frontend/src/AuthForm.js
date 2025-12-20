import React, { useState } from 'react';
import { useAuth } from './AuthContext';

function AuthForm() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [loading, setLoading] = useState(false);

  const { login, register } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      if (isLogin) {
        await login(email, password);
        // Login successful - App will re-render with authenticated state
      } else {
        await register(email, password);
        setSuccess('Account created! You can now login.');
        setIsLogin(true);
        setPassword('');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const toggleMode = () => {
    setIsLogin(!isLogin);
    setError(null);
    setSuccess(null);
  };

  return (
    <div className="auth-container">
      <div className="terminal-prompt">
        <span className="prompt-symbol">$</span>
        <span className="prompt-text">
          {isLogin ? 'todo --login' : 'todo --register'}
        </span>
      </div>

      <form onSubmit={handleSubmit} className="auth-form">
        {error && (
          <div className="error-box">
            <p>❌ {error}</p>
          </div>
        )}

        {success && (
          <div className="success-box">
            <p>✓ {success}</p>
          </div>
        )}

        <div className="form-group">
          <label htmlFor="email">Email:</label>
          <input
            type="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="user@example.com"
            className="auth-input"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="password">Password:</label>
          <input
            type="password"
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="auth-input"
            required
            minLength={6}
          />
        </div>

        <button 
          type="submit" 
          className="btn-auth"
          disabled={loading}
        >
          {loading ? 'Processing...' : (isLogin ? '[LOGIN]' : '[REGISTER]')}
        </button>
      </form>

      <div className="auth-toggle">
        <p>
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <button onClick={toggleMode} className="btn-link">
            {isLogin ? 'Register' : 'Login'}
          </button>
        </p>
      </div>
    </div>
  );
}

export default AuthForm;