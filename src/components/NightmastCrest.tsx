import React from 'react';

interface NightmastCrestProps {
  className?: string;
  size?: number;
}

export const NightmastCrest: React.FC<NightmastCrestProps> = ({ className = '', size = 32 }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="nmCrestGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FF9DE2" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#FF4EC4" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="20" cy="20" r="18" fill="url(#nmCrestGlow)" />
      {/* Crescent moon */}
      <path
        d="M23.8 8.2C17.2 8.2 11.8 13.6 11.8 20.2C11.8 26.8 17.2 32.2 23.8 32.2C26.4 32.2 28.8 31.4 30.8 30C27.5 30.2 24.4 28.4 22.8 25.4C20.4 20.9 21.8 15.2 26 12.2C27.3 11.3 28.8 10.7 30.3 10.5C28.4 9 26.2 8.2 23.8 8.2Z"
        fill="#FF85D8"
        stroke="#FFB8E8"
        strokeWidth="0.9"
      />
      {/* 4-point star */}
      <path
        d="M28.5 14.2C28.5 16.4 29.3 17.2 31.5 17.2C29.3 17.2 28.5 18 28.5 20.2C28.5 18 27.7 17.2 25.5 17.2C27.7 17.2 28.5 16.4 28.5 14.2Z"
        fill="#FFD4F1"
      />
    </svg>
  );
};
