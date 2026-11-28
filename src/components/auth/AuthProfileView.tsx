'use client';

import React from 'react';
import { LocalAccount } from './authStorage';

interface AuthProfileViewProps {
  account: LocalAccount;
  onLogout: () => void;
  onDelete: (id: string) => void;
}

export default function AuthProfileView({
  account,
  onLogout,
  onDelete,
}: AuthProfileViewProps) {
  const initials = account.username.slice(0, 2).toUpperCase();

  return (
    <div className="qh-profile-box">
      <div className="qh-profile-hero">
        <div className="qh-avatar-large">{initials}</div>
        <div>
          <strong>{account.username}</strong>
          <p
            style={{
              fontSize: '0.8rem',
              color: 'var(--sf-text-muted)',
            }}
          >
            Local profile created on {account.createdAt}
          </p>
        </div>
      </div>

      <button onClick={onLogout} style={{ width: '100%' }}>
        Sign Out / Switch Profile
      </button>

      <button
        onClick={() => onDelete(account.id)}
        style={{
          width: '100%',
          borderColor: '#ef4444',
          color: '#f87171',
        }}
      >
        Delete Local Profile
      </button>
    </div>
  );
}
