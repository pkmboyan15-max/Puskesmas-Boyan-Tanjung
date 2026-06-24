/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

interface LogoProps {
  className?: string;
  size?: number;
}

export default function PuskesmasLogo({ className = '', size = 40 }: LogoProps) {
  return (
    <svg 
      width={size} 
      height={size} 
      viewBox="0 0 100 100" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Hexagonal shape matching official Puskesmas structure */}
      <path 
        d="M50 4 L90 27 V73 L50 96 L10 73 V27 L50 4 Z" 
        fill="#1D4ED8" 
        stroke="#1D4ED8"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      
      {/* Inner White circular background */}
      <circle cx="50" cy="50" r="28" fill="white" />
      
      {/* Official symmetrical green cross */}
      <rect x="44" y="32" width="12" height="36" rx="1.5" fill="#1D4ED8" />
      <rect x="32" y="44" width="36" height="12" rx="1.5" fill="#1D4ED8" />
    </svg>
  );
}
