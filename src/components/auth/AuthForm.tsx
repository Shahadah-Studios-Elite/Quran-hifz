'use client';

import React, { useState } from 'react';
import { LocalAccount } from './authStorage';

interface AuthFormProps {
  accounts: LocalAccount[];
  initialMode: 'login' | 'register';
  onLogin: (username: string, password: string) => Promise<void>;
  onRegister: (username: string, password: string) => Promise<void>;
  onClearError: () => void;
}

export default function AuthForm({
  accounts,
  initialMode,
  onLogin,
  onRegister,
  onClearError,
}: AuthFormProps) {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'login') {
      await onLogin(username, password);
    } else {
      await onRegister(username, password);
    }
  };

  return (
    <>
      <div className="mode-tabs" style={{ width: '100%' }}>
        <button
          type="button"
          className={`mode-tab ${mode === 'login' ? 'active' : ''}`}
          style={{ flex: 1 }}
          onClick={() => {
            setMode('login');
            onClearError();
          }}
        >
          Sign In
        </button>
        <button
          type="button"
          className={`mode-tab ${mode === 'register' ? 'active' : ''}`}
          style={{ flex: 1 }}
          onClick={() => {
            setMode('register');
            onClearError();
          }}
        >
          Create Account
        </button>
      </div>

      {mode === 'login' && accounts.length > 0 && (
        <div className="qh-saved-users">
          <span
            style={{
              fontSize: '0.78rem',
              color: 'var(--sf-text-muted)',
            }}
          >
            Saved profiles on this device:
          </span>
          <div
            className="qh-quick-links"
            style={{ justifyContent: 'flex-start' }}
          >
            {accounts.map((acc) => (
              <button
                key={acc.id}
                type="button"
                className="qh-chip"
                onClick={() => setUsername(acc.username)}
              >
                {acc.username}
              </button>
            ))}
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="qh-auth-form">
        <div className="qh-setting-group">
          <label htmlFor="local-user">Username</label>
          <input
            id="local-user"
            type="text"
            required
            placeholder="e.g. Yusuf"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
        </div>

        <div className="qh-setting-group">
          <label htmlFor="local-pass">Password</label>
          <input
            id="local-pass"
            type="password"
            required
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <button
          type="submit"
          className="qh-primary-cta"
          style={{ width: '100%' }}
        >
          {mode === 'login' ? 'Sign In' : 'Create Local Account'}
        </button>
      </form>
    </>
  );
}
