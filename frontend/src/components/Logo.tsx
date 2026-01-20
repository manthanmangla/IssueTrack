import React from 'react';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  className?: string;
}

export const Logo: React.FC<LogoProps> = ({ size = 'md', showText = true, className = '' }) => {
  const sizeClasses = {
    sm: 'h-6 w-6',
    md: 'h-8 w-8',
    lg: 'h-12 w-12',
  };

  const textSizes = {
    sm: 'text-base',
    md: 'text-lg',
    lg: 'text-2xl',
  };

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {/* Logo SVG - Ticket/Issue Icon */}
      <svg
        className={sizeClasses[size]}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Background circle with gradient */}
        <defs>
          <linearGradient id="logoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0f172a" />
            <stop offset="100%" stopColor="#475569" />
          </linearGradient>
        </defs>
        
        {/* Ticket shape */}
        <rect
          x="4"
          y="8"
          width="24"
          height="16"
          rx="2"
          fill="url(#logoGradient)"
        />
        
        {/* Perforated edges (ticket style) */}
        <circle cx="16" cy="8" r="1.5" fill="#f1f5f9" />
        <circle cx="16" cy="24" r="1.5" fill="#f1f5f9" />
        
        {/* Checkmark/Issue indicator */}
        <path
          d="M12 16 L15 19 L20 12"
          stroke="#10b981"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        
        {/* Small dot for detail */}
        <circle cx="22" cy="12" r="1" fill="#f1f5f9" />
      </svg>

      {/* Text */}
      {showText && (
        <span className={`font-bold text-slate-900 ${textSizes[size]}`}>
          IssueTrack
        </span>
      )}
    </div>
  );
};
