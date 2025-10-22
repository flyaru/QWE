
import React from 'react';

export const ArwaLogo: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg viewBox="0 0 200 60" xmlns="http://www.w3.org/2000/svg" {...props}>
    <g fontFamily="Arial, sans-serif" fontWeight="bold">
      {/* 'A' Shape */}
      <polygon points="10,50 35,5 60,50" fill="#C00000"/>
      <polygon points="30,50 35,40 40,50" fill="#003366"/>
      <path d="M 35 5 L 140 20" stroke="#C00000" strokeWidth="3"/>
      
      {/* Star inside 'A' */}
      <polygon points="35,15 37,22 43,22 38.5,26 40,33 35,29 30,33 31.5,26 27,22 33,22" fill="black"/>

      {/* Airplane */}
      <g transform="translate(135, 15) scale(0.1)">
        <path fill="#003366" d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/>
      </g>
      
      {/* 'rwa' Text */}
      <text x="70" y="45" fontSize="40" fill="#C00000">
        rwa
      </text>
    </g>
  </svg>
);
