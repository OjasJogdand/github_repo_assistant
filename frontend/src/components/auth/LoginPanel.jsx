import { useState } from 'react';

export default function LoginPanel({ onLogin, onSignup }) {
  const [mode, setMode] = useState('login'); // 'login' or 'signup'
  const [formData, setFormData] = useState({ email: '', password: '', confirmPassword: '' });
  const [errorMessage, setErrorMessage] = useState('');

  const updateField = (field, value) => {
    setFormData((current) => ({ ...current, [field]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage('');

    if (mode === 'signup') {
      if (formData.password !== formData.confirmPassword) {
        setErrorMessage('Passwords do not match.');
        return;
      }
      if (!formData.password) {
        setErrorMessage('Password cannot be empty.');
        return;
      }
      
      const result = await onSignup({ email: formData.email, password: formData.password });
      if (!result?.ok) {
        setErrorMessage(result?.message || 'Signup failed.');
        return;
      }
    } else {
      const result = await onLogin({ email: formData.email, password: formData.password });
      if (!result?.ok) {
        setErrorMessage(result?.message || 'Login failed.');
        return;
      }
    }
  };

  const toggleMode = () => {
    setMode(mode === 'login' ? 'signup' : 'login');
    setErrorMessage('');
  };

  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="auth-header">
          <div className="brand-mark">G</div>
          <div>
            <h2>{mode === 'login' ? 'Welcome back' : 'Create an account'}</h2>
            <p>
              {mode === 'login'
                ? 'Sign in to access your workspace.'
                : 'Sign up to start chatting with your repositories.'}
            </p>
          </div>
        </div>

        <div className="auth-tabs" style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', borderBottom: '1px solid #333' }}>
          <button 
            type="button" 
            onClick={() => { setMode('login'); setErrorMessage(''); }}
            style={{ 
              background: 'none', 
              border: 'none', 
              color: mode === 'login' ? '#fff' : '#888',
              borderBottom: mode === 'login' ? '2px solid #fff' : '2px solid transparent',
              padding: '0.5rem 1rem',
              cursor: 'pointer',
              fontWeight: mode === 'login' ? '600' : '400'
            }}
          >
            Login
          </button>
          <button 
            type="button" 
            onClick={() => { setMode('signup'); setErrorMessage(''); }}
            style={{ 
              background: 'none', 
              border: 'none', 
              color: mode === 'signup' ? '#fff' : '#888',
              borderBottom: mode === 'signup' ? '2px solid #fff' : '2px solid transparent',
              padding: '0.5rem 1rem',
              cursor: 'pointer',
              fontWeight: mode === 'signup' ? '600' : '400'
            }}
          >
            Sign Up
          </button>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <label>
            Email
            <input
              type="email"
              value={formData.email}
              onChange={(event) => updateField('email', event.target.value)}
              placeholder="you@example.com"
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={formData.password}
              onChange={(event) => updateField('password', event.target.value)}
              placeholder="Enter your password"
              required
            />
          </label>
          
          {mode === 'signup' && (
            <label>
              Confirm Password
              <input
                type="password"
                value={formData.confirmPassword}
                onChange={(event) => updateField('confirmPassword', event.target.value)}
                placeholder="Confirm your password"
                required
              />
            </label>
          )}

          {errorMessage && <div className="form-error">{errorMessage}</div>}
          
          <button className="primary-button" type="submit" style={{ marginTop: '1rem' }}>
            {mode === 'login' ? 'Login' : 'Create Account'}
          </button>
        </form>
        
        <div style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.875rem', color: '#888' }}>
          {mode === 'login' ? (
            <span>Don't have an account? <a href="#" onClick={(e) => { e.preventDefault(); toggleMode(); }} style={{ color: '#fff' }}>Sign up</a></span>
          ) : (
            <span>Already have an account? <a href="#" onClick={(e) => { e.preventDefault(); toggleMode(); }} style={{ color: '#fff' }}>Login</a></span>
          )}
        </div>
      </section>
    </main>
  );
}