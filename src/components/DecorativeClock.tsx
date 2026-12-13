import React, { useEffect, useState } from 'react';
import { ClockStyle } from '../types/gallery';

interface DecorativeClockProps {
  styleVariant: ClockStyle;
  isDarkWall: boolean;
  className?: string;
}

export const DecorativeClock: React.FC<DecorativeClockProps> = ({
  styleVariant,
  isDarkWall,
  className = '',
}) => {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const seconds = now.getSeconds();
  const minutes = now.getMinutes() + seconds / 60;
  const hours = (now.getHours() % 12) + minutes / 60;

  const secDeg = seconds * 6;
  const minDeg = minutes * 6;
  const hourDeg = hours * 30;

  if (styleVariant === 'acrylic-3d') {
    const numeralColor = isDarkWall ? '#f3efe6' : '#1b1d22';
    const handColor = isDarkWall ? '#e5c687' : '#18181b';
    const ringShadow = isDarkWall
      ? 'drop-shadow(0 8px 12px rgba(0,0,0,0.75))'
      : 'drop-shadow(0 6px 10px rgba(0,0,0,0.28))';

    return (
      <div
        className={`relative flex items-center justify-center select-none ${className}`}
        style={{ filter: ringShadow }}
      >
        <svg viewBox="0 0 240 240" className="w-full h-full overflow-visible">
          {/* 3D Floating Acrylic Radial Ticks */}
          {Array.from({ length: 12 }).map((_, i) => {
            const angle = (i * 30 * Math.PI) / 180;
            const x1 = 120 + Math.sin(angle) * 92;
            const y1 = 120 - Math.cos(angle) * 92;
            const x2 = 120 + Math.sin(angle) * 106;
            const y2 = 120 - Math.cos(angle) * 106;
            return (
              <line
                key={i}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={numeralColor}
                strokeWidth={i % 3 === 0 ? 5 : 2.5}
                strokeLinecap="round"
              />
            );
          })}
          {/* Large 3D Acrylic Cardinal Numerals */}
          <text x="120" y="45" textAnchor="middle" fill={numeralColor} fontSize="22" fontWeight="700" fontFamily="Georgia, serif">12</text>
          <text x="197" y="127" textAnchor="middle" fill={numeralColor} fontSize="22" fontWeight="700" fontFamily="Georgia, serif">3</text>
          <text x="120" y="209" textAnchor="middle" fill={numeralColor} fontSize="22" fontWeight="700" fontFamily="Georgia, serif">6</text>
          <text x="43" y="127" textAnchor="middle" fill={numeralColor} fontSize="22" fontWeight="700" fontFamily="Georgia, serif">9</text>

          {/* Center Acrylic Hub */}
          <circle cx="120" cy="120" r="10" fill={handColor} />
          {/* Hour Hand */}
          <line
            x1="120"
            y1="120"
            x2="120"
            y2="66"
            stroke={handColor}
            strokeWidth="5.5"
            strokeLinecap="round"
            transform={`rotate(${hourDeg} 120 120)`}
          />
          {/* Minute Hand */}
          <line
            x1="120"
            y1="120"
            x2="120"
            y2="44"
            stroke={handColor}
            strokeWidth="3.5"
            strokeLinecap="round"
            transform={`rotate(${minDeg} 120 120)`}
          />
          {/* Sweep Second Hand */}
          <line
            x1="120"
            y1="134"
            x2="120"
            y2="36"
            stroke="#d97706"
            strokeWidth="1.8"
            strokeLinecap="round"
            transform={`rotate(${secDeg} 120 120)`}
          />
          <circle cx="120" cy="120" r="4" fill="#d97706" />
        </svg>
      </div>
    );
  }

  if (styleVariant === 'oversized-luxury') {
    const gold = '#d4af63';
    const darkMetal = '#1b1d21';
    const numerals = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];

    return (
      <div
        className={`relative flex items-center justify-center select-none ${className}`}
        style={{
          filter: 'drop-shadow(0 16px 26px rgba(0,0,0,0.42))',
        }}
      >
        <svg viewBox="0 0 260 260" className="w-full h-full">
          <defs>
            <linearGradient id="goldBezel" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#f3dc9c" />
              <stop offset="45%" stopColor="#c59946" />
              <stop offset="100%" stopColor="#856322" />
            </linearGradient>
            <radialGradient id="dialShadow" cx="50%" cy="50%" r="50%">
              <stop offset="72%" stopColor="rgba(0,0,0,0)" />
              <stop offset="100%" stopColor="rgba(0,0,0,0.22)" />
            </radialGradient>
          </defs>
          {/* Open Skeleton Outer Rim */}
          <circle cx="130" cy="130" r="118" fill={isDarkWall ? 'rgba(18,20,24,0.88)' : 'rgba(24,24,27,0.92)'} stroke="url(#goldBezel)" strokeWidth="7" />
          <circle cx="130" cy="130" r="82" fill="none" stroke="url(#goldBezel)" strokeWidth="2.5" opacity="0.7" />
          <circle cx="130" cy="130" r="114" fill="url(#dialShadow)" />

          {/* Roman Numerals */}
          {numerals.map((roman, i) => {
            const angle = (i * 30 * Math.PI) / 180;
            const x = 130 + Math.sin(angle) * 98;
            const y = 130 - Math.cos(angle) * 98 + 5;
            return (
              <text
                key={roman}
                x={x}
                y={y}
                textAnchor="middle"
                fill="#f2dfb2"
                fontSize="13"
                fontWeight="600"
                fontFamily="Georgia, serif"
              >
                {roman}
              </text>
            );
          })}

          {/* Subtle Inner Crosshair Spokes */}
          {[0, 90, 180, 270].map((deg) => (
            <line
              key={deg}
              x1="130"
              y1="52"
              x2="130"
              y2="130"
              stroke={gold}
              strokeWidth="1.2"
              opacity="0.35"
              transform={`rotate(${deg} 130 130)`}
            />
          ))}

          {/* Hands */}
          <line
            x1="130"
            y1="130"
            x2="130"
            y2="74"
            stroke="url(#goldBezel)"
            strokeWidth="5"
            strokeLinecap="round"
            transform={`rotate(${hourDeg} 130 130)`}
          />
          <line
            x1="130"
            y1="130"
            x2="130"
            y2="52"
            stroke="#f7ebd2"
            strokeWidth="3.2"
            strokeLinecap="round"
            transform={`rotate(${minDeg} 130 130)`}
          />
          <line
            x1="130"
            y1="146"
            x2="130"
            y2="44"
            stroke={gold}
            strokeWidth="1.5"
            strokeLinecap="round"
            transform={`rotate(${secDeg} 130 130)`}
          />
          <circle cx="130" cy="130" r="7" fill="url(#goldBezel)" stroke={darkMetal} strokeWidth="2" />
        </svg>
      </div>
    );
  }

  // Modern Minimalist Clock
  return (
    <div
      className={`relative flex items-center justify-center select-none ${className}`}
      style={{
        filter: 'drop-shadow(0 14px 22px rgba(0,0,0,0.34))',
      }}
    >
      <svg viewBox="0 0 240 240" className="w-full h-full">
        <defs>
          <linearGradient id="minGlaze" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="rgba(255,255,255,0.22)" />
            <stop offset="45%" stopColor="rgba(255,255,255,0.03)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0)" />
          </linearGradient>
        </defs>
        <circle
          cx="120"
          cy="120"
          r="112"
          fill={isDarkWall ? '#17191d' : '#f9f8f5'}
          stroke={isDarkWall ? '#3f444e' : '#18181b'}
          strokeWidth="6"
        />
        {Array.from({ length: 12 }).map((_, i) => {
          const angle = (i * 30 * Math.PI) / 180;
          const inner = i % 3 === 0 ? 86 : 93;
          const x1 = 120 + Math.sin(angle) * inner;
          const y1 = 120 - Math.cos(angle) * inner;
          const x2 = 120 + Math.sin(angle) * 102;
          const y2 = 120 - Math.cos(angle) * 102;
          return (
            <line
              key={i}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={isDarkWall ? '#e4e4e7' : '#18181b'}
              strokeWidth={i % 3 === 0 ? 3.5 : 1.5}
              strokeLinecap="round"
            />
          );
        })}
        {/* Hour & Minute Hands */}
        <line
          x1="120"
          y1="120"
          x2="120"
          y2="68"
          stroke={isDarkWall ? '#f4f4f5' : '#111111'}
          strokeWidth="4.8"
          strokeLinecap="round"
          transform={`rotate(${hourDeg} 120 120)`}
        />
        <line
          x1="120"
          y1="120"
          x2="120"
          y2="46"
          stroke={isDarkWall ? '#d4d4d8' : '#27272a'}
          strokeWidth="3"
          strokeLinecap="round"
          transform={`rotate(${minDeg} 120 120)`}
        />
        <line
          x1="120"
          y1="134"
          x2="120"
          y2="38"
          stroke="#c2410c"
          strokeWidth="1.6"
          strokeLinecap="round"
          transform={`rotate(${secDeg} 120 120)`}
        />
        <circle cx="120" cy="120" r="5" fill="#c2410c" />
        {/* Glass reflection arc */}
        <circle cx="120" cy="120" r="109" fill="url(#minGlaze)" />
      </svg>
    </div>
  );
};
