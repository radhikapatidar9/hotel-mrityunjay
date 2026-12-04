import React from "react";

export function TridentLogo({ className = "", size = 28, color = "#C99A43" }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Hotel Mahamrityunjay Trident Symbol"
    >
      {/* Central Trishul Spear */}
      <path
        d="M24 3C23.2 7.5 21.5 12 19 14.5C21.8 14.5 23 12 24 9.5C25 12 26.2 14.5 29 14.5C26.5 12 24.8 7.5 24 3Z"
        fill={color}
      />
      {/* Central Shaft */}
      <path
        d="M23 10H25V39H23V10Z"
        fill={color}
      />
      {/* Left Curved Prong */}
      <path
        d="M12 9C12 17 17.5 24 23 25V22.8C18.5 21.8 14.2 16.5 14.2 9H12Z"
        fill={color}
      />
      <circle cx="12" cy="8" r="1.8" fill={color} />
      {/* Right Curved Prong */}
      <path
        d="M36 9C36 17 30.5 24 25 25V22.8C29.5 21.8 33.8 16.5 33.8 9H36Z"
        fill={color}
      />
      <circle cx="36" cy="8" r="1.8" fill={color} />
      {/* Base Damru / Ring */}
      <ellipse cx="24" cy="38" rx="4.5" ry="2" fill={color} />
      <path
        d="M21 40L27 46H21L27 40"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default TridentLogo;
