import React from 'react'

const VintageStamp = ({
  timestamp = '2024-02-26 13:56',
  size = 120,
  color = '#6b4226',
}) => {
  const pathId = React.useId ? React.useId() : 'stamp-text-path'
  const filterId = React.useId ? React.useId() : 'stamp-grunge-filter'

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 400 400"
      xmlns="http://www.w3.org/2000/svg"
      className="vintage-stamp-svg"
    >
      <defs>
        <path
          id={pathId}
          d="M 200, 200 m -140, 0 a 140,140 0 1,1 280,0 a 140,140 0 1,1 -280,0"
          fill="none"
        />
        <filter id={filterId} x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="4" result="noise" />
          <feColorMatrix
            in="noise"
            type="matrix"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -9"
            result="highContrastNoise"
          />
          <feComposite operator="in" in="SourceGraphic" in2="highContrastNoise" />
        </filter>
        <g id="gift-box-icon-paths">
          <path d="M130 200 L150 250 L230 270 L260 190 L190 170 Z" fill="none" strokeWidth="8" strokeLinejoin="round" />
          <path d="M130 200 L190 170 L250 130 L200 150 Z" fill="none" strokeWidth="8" strokeLinejoin="round" />
          <path d="M190 170 L190 260" fill="none" strokeWidth="6" />
          <path d="M150 250 L160 190" fill="none" strokeWidth="4" />
          <path d="M190 170 C 190 140, 150 140, 160 170 C 170 200, 210 200, 220 170" fill="none" strokeWidth="8" />
          <path d="M250 130 C 270 150, 300 170, 280 190" fill="none" strokeWidth="6" />
          <path d="M130 200 C 110 210, 80 230, 100 250" fill="none" strokeWidth="6" />
        </g>
      </defs>

      <g fill={color} stroke={color} filter={`url(#${filterId})`} style={{ opacity: 0.85 }}>
        <circle cx="200" cy="200" r="165" fill="none" strokeWidth="12" />
        <use href="#gift-box-icon-paths" />
        <text
          fontFamily="'Courier New', Courier, monospace, serif"
          fontWeight="bold"
          fontSize="26"
          letterSpacing="2px"
          fill={color}
          stroke="none"
        >
          <textPath href={`#${pathId}`} startOffset="50%" textAnchor="middle">
            TIMELESS GIFT • {timestamp} •
          </textPath>
        </text>
      </g>
    </svg>
  )
}

export default VintageStamp
