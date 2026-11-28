'use client';

import React, { useEffect, useState } from 'react';
import {
  LocalAccount,
  captureCurrentSnapshot,
  hashPassword,
  loadAccounts,
  restoreAccountSnapshot,
  saveAccounts,
} from './authStorage';
import AuthForm from './AuthForm';
import AuthProfileView from './AuthProfileView';

export default function LocalAuth() {
  const [accounts, setAccounts] = useState<LocalAccount[]>([]);
  const [activeUser, setActiveUser] = useState<LocalAccount | null>(null);
  const [open, setOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    const saved = loadAccounts();
    setAccounts(saved);

    const activeId = localStorage.getItem('qh-active-user-id');
    if (activeId) {
      const found = saved.find((a) => a.id === activeId) || null;
      setActiveUser(found);
    }
  }, []);

  useEffect(() => {
    if (!activeUser) return;

    const syncSnapshot = () => {
      const snap = captureCurrentSnapshot();
      const updated = accounts.map((acc) =>
        acc.id === activeUser.id ? { ...acc, snapshot: snap } : acc
      );
      saveAccounts(updated);
    };

    const interval = setInterval(syncSnapshot, 4000);
    window.addEventListener('beforeunload', syncSnapshot);
    return () => {
      clearInterval(interval);
      window.removeEventListener('beforeunload', syncSnapshot);
    };
  }, [activeUser, accounts]);

  const handleRegister = async (username: string, password: string) => {
    setErrorMsg(null);
    setSuccessMsg(null);

    const cleanName = username.trim();
    if (cleanName.length < 2) {
      setErrorMsg('Username must be at least 2 characters.');
      return;
    }
    if (password.length < 4) {
      setErrorMsg('Password must be at least 4 characters.');
      return;
    }

    const exists = accounts.some(
      (a) => a.username.toLowerCase() === cleanName.toLowerCase()
    );
    if (exists) {
      setErrorMsg('This username already exists on this device.');
      return;
    }

    const passwordHash = await hashPassword(password);
    const newAccount: LocalAccount = {
      id: 'usr-' + Date.now(),
      username: cleanName,
      passwordHash,
      createdAt: new Date().toISOString().slice(0, 10),
      snapshot: captureCurrentSnapshot(),
    };

    const nextList = [...accounts, newAccount];
    setAccounts(nextList);
    setActiveUser(newAccount);
    saveAccounts(nextList);
    localStorage.setItem('qh-active-user-id', newAccount.id);
    setSuccessMsg(`Account created and signed in: ${newAccount.username}`);
  };

  const handleLogin = async (username: string, password: string) => {
    setErrorMsg(null);
    setSuccessMsg(null);

    const cleanName = username.trim().toLowerCase();
    const target = accounts.find(
      (a) => a.username.toLowerCase() === cleanName
    );
    if (!target) {
      setErrorMsg('Account not found on this device.');
      return;
    }

    const inputHash = await hashPassword(password);
    if (inputHash !== target.passwordHash) {
      setErrorMsg('Incorrect password.');
      return;
    }

    restoreAccountSnapshot(target);
    setActiveUser(target);
    localStorage.setItem('qh-active-user-id', target.id);
    setSuccessMsg(`Welcome back, ${target.username}!`);
    setTimeout(() => window.location.reload(), 650);
  };

  const handleLogout = () => {
    localStorage.removeItem('qh-active-user-id');
    setActiveUser(null);
    setSuccessMsg('Signed out.');
  };

  const handleDeleteAccount = (id: string) => {
    const filtered = accounts.filter((a) => a.id !== id);
    setAccounts(filtered);
    saveAccounts(filtered);
    if (activeUser?.id === id) {
      localStorage.removeItem('qh-active-user-id');
      setActiveUser(null);
    }
  };

  const initials = activeUser
    ? activeUser.username.slice(0, 2).toUpperCase()
    : '';

  return (
    <>
      <button
        className="qh-auth-pill"
        onClick={() => {
          setErrorMsg(null);
          setSuccessMsg(null);
          setOpen(true);
        }}
        title={
          activeUser ? `Signed in: ${activeUser.username}` : 'Local Sign In'
        }
      >
        {activeUser ? (
          <>
            <span className="qh-avatar-circle">{initials}</span>
            <span>{activeUser.username}</span>
          </>
        ) : (
          <span>Sign In</span>
        )}
      </button>

      {open && (
        <div
          className="qh-modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
        >
          <div className="qh-modal-card">
            <div className="qh-modal-header">
              <h3>QuranHifz Local Account</h3>
              <button
                className="qh-modal-close"
                onClick={() => setOpen(false)}
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            {errorMsg && <div className="qh-auth-error">{errorMsg}</div>}
            {successMsg && <div className="qh-auth-feedback">{successMsg}</div>}

            {activeUser ? (
              <AuthProfileView
                account={activeUser}
                onLogout={handleLogout}
                onDelete={handleDeleteAccount}
              />
            ) : (
              <AuthForm
                accounts={accounts}
                initialMode={accounts.length === 0 ? 'register' : 'login'}
                onLogin={handleLogin}
                onRegister={handleRegister}
                onClearError={() => setErrorMsg(null)}
              />
            )}
          </div>
        </div>
      )}
    </>
  );
}
