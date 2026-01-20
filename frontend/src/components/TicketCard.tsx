import React from 'react';
import { StatusBadge } from './StatusBadge';
import type { TicketStatusType } from './StatusBadge';

interface TicketCardProps {
  title: string;
  description: string;
  status: TicketStatusType;
  createdByEmail?: string;
  onClick?: () => void;
}

export const TicketCard: React.FC<TicketCardProps> = ({
  title,
  description,
  status,
  createdByEmail,
  onClick,
}) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full flex-col rounded-lg border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:border-slate-400"
    >
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
        <StatusBadge status={status} size="sm" />
      </div>
      <p className="mb-2 line-clamp-2 text-xs text-slate-600">{description}</p>
      {createdByEmail && (
        <p className="mt-1 text-xs text-slate-400">Created by: {createdByEmail}</p>
      )}
    </button>
  );
};


