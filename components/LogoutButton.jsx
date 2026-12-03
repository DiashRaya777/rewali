'use client';
import { LogOut } from 'lucide-react';
import { api } from './api-client';

export default function LogoutButton({ className = '', children }) {
  return (
    <button
      className={className}
      onClick={async () => { await api('/api/auth/logout'); window.location.href = '/masuk'; }}
    >
      <LogOut className="h-4 w-4" /> {children || 'Keluar'}
    </button>
  );
}
