import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from './AuthContext';

const TURNSTILE_SITE_KEY = process.env.REACT_APP_TURNSTILE_SITE_KEY;

function AuthForm() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [captchaToken, setCaptchaToken] = useState(null);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [loading, setLoading] = useState(false);
  const turnstileRef = useRef(null);
  const widgetIdRef = useRef(null);

  const { login, register } = useAuth();

  // Load Turnstile script
  useEffect(() => {
    if (!TURNSTILE_SITE_KEY || TURNSTILE_SITE_KEY === 'your_turnstile_site_key') {
      return;
    }

    // Check if script already loaded
    if (document.querySelector('script[src*="turnstile"]')) {
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.async = true;
    document.head.appendChild(script);

    return () => {
      // Cleanup widget on unmount
      if (widgetIdRef.current && window.turnstile) {
        window.turnstile.remove(widgetIdRef.current);
      }
    };
  }, []);

  // Render Turnstile widget when switching to register mode
  useEffect(() => {
    if (!isLogin && TURNSTILE_SITE_KEY && TURNSTILE_SITE_KEY !== 'your_turnstile_site_key') {
      // Wait for script to load
      const renderWidget = () => {
        if (window.turnstile && turnstileRef.current) {
          // Remove existing widget
          if (widgetIdRef.current) {
            window.turnstile.remove(widgetIdRef.current);
          }

          widgetIdRef.current = window.turnstile.render(turnstileRef.current, {
            sitekey: TURNSTILE_SITE_KEY,
            callback: (token) => {
              setCaptchaToken(token);
            },
            'expired-callback': () => {
              setCaptchaToken(null);
            },
            theme: 'dark'
          });
        }
      };

      // Check if script is loaded
      if (window.turnstile) {
        renderWidget();
      } else {
        // Wait for script to load
        const interval = setInterval(() => {
          if (window.turnstile) {
            clearInterval(interval);
            renderWidget();
          }
        }, 100);

        return () => clearInterval(interval);
      }
    }

    // Reset token when switching to login
    if (isLogin) {
      setCaptchaToken(null);
    }
  }, [isLogin]);

  const resetCaptcha = () => {
    if (widgetIdRef.current && window.turnstile) {
      window.turnstile.reset(widgetIdRef.current);
      setCaptchaToken(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      if (isLogin) {
        await login(email, password);
      } else {
        // Check CAPTCHA for registration
        if (TURNSTILE_SITE_KEY && TURNSTILE_SITE_KEY !== 'your_turnstile_site_key' && !captchaToken) {
          setError('Please complete the CAPTCHA verification.');
          setLoading(false);
          return;
        }

        await register(email, password, captchaToken);
        setSuccess('Account created! You can now login.');
        setIsLogin(true);
        setPassword('');
        setCaptchaToken(null);
      }
    } catch (err) {
      setError(err.message);
      resetCaptcha();
    } finally {
      setLoading(false);
    }
  };

  const toggleMode = () => {
    setIsLogin(!isLogin);
    setError(null);
    setSuccess(null);
    setCaptchaToken(null);
  };

  return (
    <div className="auth-container">
      <form onSubmit={handleSubmit} className="auth-form">
        {error && (
          <div className="error-box">
            <p>{error}</p>
          </div>
        )}

        {success && (
          <div className="success-box">
            <p>{success}</p>
          </div>
        )}

        <div className="form-group">
          <label htmlFor="email">Email</label>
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
          <label htmlFor="password">Password</label>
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

        {!isLogin && TURNSTILE_SITE_KEY && TURNSTILE_SITE_KEY !== 'your_turnstile_site_key' && (
          <div className="form-group">
            <div ref={turnstileRef} className="turnstile-widget"></div>
          </div>
        )}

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