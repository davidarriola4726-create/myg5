import React from 'react';

interface BrandingLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'hero';
  showText?: boolean;
  className?: string;
}

export const BrandingLogo: React.FC<BrandingLogoProps> = ({
  size = 'md',
  showText = true,
  className = '',
}) => {
  const sizeMap = {
    sm: { w: 40, h: 28, text: 'text-sm', sub: 'text-[10px]' },
    md: { w: 64, h: 44, text: 'text-base', sub: 'text-xs' },
    lg: { w: 100, h: 68, text: 'text-xl', sub: 'text-sm' },
    xl: { w: 160, h: 108, text: 'text-2xl', sub: 'text-base' },
    hero: { w: 280, h: 180, text: 'text-3xl', sub: 'text-lg' },
  };

  const currentSize = sizeMap[size];

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {/* High-precision SVG faithful recreation of the MYG Tire & 3 Red Speed Swooshes */}
      <svg
        width={currentSize.w}
        height={currentSize.h}
        viewBox="0 0 320 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 drop-shadow-md select-none"
      >
        <defs>
          <linearGradient id="tireGrad" x1="160" y1="10" x2="240" y2="190" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#252528" />
            <stop offset="50%" stopColor="#111113" />
            <stop offset="100%" stopColor="#080809" />
          </linearGradient>
          <linearGradient id="rimGrad" x1="180" y1="20" x2="230" y2="170" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#e2e8f0" />
          </linearGradient>
          <linearGradient id="redStreakGrad" x1="0" y1="100" x2="320" y2="100" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#dc2626" />
            <stop offset="60%" stopColor="#ef4444" />
            <stop offset="100%" stopColor="#b91c1c" />
          </linearGradient>
          <filter id="glowRed" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="2" stdDeviation="4" floodColor="#ef4444" floodOpacity="0.4" />
          </filter>
        </defs>

        {/* 1. Main Wheel / Tire Perspective Geometry */}
        <g transform="translate(45, 0)">
          {/* Outer Black Tire Body */}
          <ellipse
            cx="175"
            cy="95"
            rx="58"
            ry="82"
            fill="url(#tireGrad)"
            stroke="#2d3036"
            strokeWidth="3"
          />

          {/* Outer Tire Tread Shadow & Depth */}
          <ellipse
            cx="171"
            cy="95"
            rx="54"
            ry="78"
            fill="#09090b"
          />

          {/* White Alloy Rim Lip */}
          <ellipse
            cx="183"
            cy="95"
            rx="36"
            ry="68"
            fill="url(#rimGrad)"
            stroke="#cbd5e1"
            strokeWidth="2"
          />

          {/* Inner Wheel Hub / Spokes Background */}
          <ellipse
            cx="184"
            cy="95"
            rx="27"
            ry="53"
            fill="#09090b"
          />

          {/* Wheel Spokes (White geometric spokes angled in perspective) */}
          <path
            d="M184 95 L170 52 L178 50 Z M184 95 L196 52 L188 50 Z M184 95 L208 85 L207 93 Z M184 95 L206 115 L200 120 Z M184 95 L182 144 L175 142 Z M184 95 L192 144 L186 142 Z M184 95 L165 110 L166 102 Z"
            fill="#ffffff"
          />

          {/* Center Wheel Hub Cap */}
          <ellipse
            cx="184"
            cy="95"
            rx="8"
            ry="14"
            fill="#1e293b"
            stroke="#f8fafc"
            strokeWidth="1.5"
          />
        </g>

        {/* 2. Three Dynamic Aerodynamic Red Swooshes Cutting Across Left to Right */}
        <g filter="url(#glowRed)">
          {/* Top Red Blade */}
          <path
            d="M 12 170 C 65 130, 130 68, 305 60 L 315 78 C 170 78, 90 125, 26 173 Z"
            fill="url(#redStreakGrad)"
          />

          {/* Middle Red Blade */}
          <path
            d="M 32 176 C 85 142, 140 88, 308 82 L 316 99 C 180 99, 108 140, 48 180 Z"
            fill="url(#redStreakGrad)"
          />

          {/* Bottom Red Blade */}
          <path
            d="M 54 182 C 105 154, 155 106, 290 102 L 285 118 C 175 118, 120 152, 68 184 Z"
            fill="url(#redStreakGrad)"
          />
        </g>
      </svg>

      {showText && (
        <div className="flex flex-col">
          <span className={`font-black tracking-wider text-slate-100 uppercase leading-tight ${currentSize.text}`}>
            CONTROL DE MANTENIMIENTO <span className="text-red-500 font-extrabold">MYG</span>
          </span>
          <span className={`text-slate-400 font-medium tracking-wide ${currentSize.sub}`}>
            Gestión Vehicular Integral • Flota Pesada & Liviana
          </span>
        </div>
      )}
    </div>
  );
};
