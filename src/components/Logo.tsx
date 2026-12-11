import React from 'react';

interface LogoProps {
  onClick?: () => void;
  compact?: boolean;
}

export const Logo: React.FC<LogoProps> = ({ onClick, compact = false }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-2.5 text-left focus:outline-none group"
    >
      <div className="w-8 h-8 rounded-md bg-[#17324D] flex items-center justify-center shrink-0 border border-[#102438]">
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M4 19V7.5L12 4L20 7.5V19"
            stroke="#FFFFFF"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M9.5 19V12.5H14.5V19"
            stroke="#6EE7B7"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M2 19H22"
            stroke="#94A3B8"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
        </svg>
      </div>
      {!compact && (
        <div className="leading-tight">
          <div className="font-heading font-bold text-[15px] text-[#17324D] tracking-tight group-hover:text-[#247C78] transition-colors">
            CampusConnect
          </div>
          <div className="text-[11px] font-medium text-[#64748B] tracking-wide">
            Student Support
          </div>
        </div>
      )}
    </button>
  );
};
