import { useState } from 'react';

export default function LoginPanel({ onLogin }) {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [errorMessage, setErrorMessage] = useState('');

  const updateField = (field, value) => {
    setFormData((current) => ({ ...current, [field]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const result = await onLogin(formData);

    if (!result?.ok) {
      setErrorMessage(result?.message || 'Login failed.');
      return;
    }

    setErrorMessage('');
  };

  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="auth-header">
          <div className="brand-mark">G</div>
          <div>
            <h2>Sign in</h2>
            <p>Use a simple login gate before entering the chat workspace.</p>
          </div>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <label>
            Email
            <input
              type="email"
              value={formData.email}
              onChange={(event) => updateField('email', event.target.value)}
              placeholder="you@example.com"
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={formData.password}
              onChange={(event) => updateField('password', event.target.value)}
              placeholder="Enter your password"
            />
          </label>
          {errorMessage ? <div className="form-error">{errorMessage}</div> : null}
          <button className="primary-button" type="submit">
            Enter Workspace
          </button>
        </form>
      </section>
    </main>
  );
}