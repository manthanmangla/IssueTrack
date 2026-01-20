import React from 'react';

export type TicketStatusType = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';

interface StatusBadgeProps {
  status: TicketStatusType;
  size?: 'sm' | 'md';
}

const STATUS_CONFIG: Record<
  TicketStatusType,
  {
    label: string;
    classes: string;
  }
> = {
  OPEN: {
    label: 'Open',
    classes: 'bg-slate-100 text-slate-800 border-slate-200',
  },
  IN_PROGRESS: {
    label: 'In Progress',
    classes: 'bg-blue-100 text-blue-800 border-blue-200',
  },
  RESOLVED: {
    label: 'Resolved',
    classes: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  },
  CLOSED: {
    label: 'Closed',
    classes: 'bg-red-100 text-red-800 border-red-200',
  },
};

const SIZE_CONFIG: Record<
  NonNullable<StatusBadgeProps['size']>,
  {
    padding: string;
    text: string;
  }
> = {
  sm: {
    padding: 'px-2 py-0.5',
    text: 'text-[10px]',
  },
  md: {
    padding: 'px-3 py-1',
    text: 'text-xs',
  },
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'md' }) => {
  const config = STATUS_CONFIG[status];
  const sizeConfig = SIZE_CONFIG[size];

  return (
    <span
      className={[
        'inline-flex items-center rounded-full border font-medium uppercase tracking-wide',
        sizeConfig.padding,
        sizeConfig.text,
        config.classes,
      ].join(' ')}
    >
      {config.label}
    </span>
  );
};

