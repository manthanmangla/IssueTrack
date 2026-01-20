import React from 'react';

interface AlertProps {
  type?: 'success' | 'error' | 'info';
  message: string;
}

const typeClasses: Record<NonNullable<AlertProps['type']>, string> = {
  success: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  error: 'border-red-200 bg-red-50 text-red-800',
  info: 'border-slate-200 bg-slate-50 text-slate-800',
};

export const Alert: React.FC<AlertProps> = ({ type = 'info', message }) => {
  if (!message) return null;

  return (
    <div className={`rounded-md border px-3 py-2 text-sm ${typeClasses[type]}`}>{message}</div>
  );
};


