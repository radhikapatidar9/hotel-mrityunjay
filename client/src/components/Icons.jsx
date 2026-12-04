import React from "react";

export function Icon({ name, className = "" }) {
  const icons = {
    wifi: (
      <>
        <path d="M2 8.5a15 15 0 0 1 20 0M5 12a10.5 10.5 0 0 1 14 0M8.5 15.5a5.5 5.5 0 0 1 7 0" />
        <circle cx="12" cy="19" r="1.2" fill="currentColor" />
      </>
    ),
    ac: (
      <>
        <rect x="2" y="4" width="20" height="9" rx="2" />
        <path d="M6 10h12M7 16v3M12 16v4M17 16v3" />
      </>
    ),
    desk: (
      <>
        <path d="M3 20h18M5 20V11h14v9M9 11V7a3 3 0 0 1 6 0v4" />
        <circle cx="12" cy="4" r="1" />
      </>
    ),
    clean: (
      <>
        <path d="M14 3l-4 9M7 12h10l2 9H5z" />
        <path d="M9 16v5M13 16v5" />
      </>
    ),
    car: (
      <>
        <path d="M4 16V11l2-5h12l2 5v5M4 16h16M4 16v3h3v-3M17 16v3h3v-3" />
        <circle cx="8" cy="13" r="1" />
        <circle cx="16" cy="13" r="1" />
      </>
    ),
    nosmoke: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M5.6 5.6l12.8 12.8M7 13h7M16 13h1" />
      </>
    ),
    sofa: (
      <>
        <path d="M4 11V8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3" />
        <path d="M2 12a2 2 0 0 1 4 0v2h12v-2a2 2 0 0 1 4 0v5H2zM5 17v2M19 17v2" />
      </>
    ),
    fridge: (
      <>
        <rect x="6" y="2" width="12" height="20" rx="2" />
        <path d="M6 9h12M9 5v2M9 12v3" />
      </>
    ),
    bed: (
      <>
        <path d="M3 18V7M3 13h18v5M21 18v-3a3 3 0 0 0-3-3h-7v1" />
        <circle cx="7" cy="10" r="2" />
      </>
    ),
    user: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21a8 8 0 0 1 16 0" />
      </>
    ),
    size: (
      <path d="M4 9V4h5M20 15v5h-5M4 4l7 7M20 20l-7-7" />
    ),
    pin: (
      <>
        <path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z" />
        <circle cx="12" cy="10" r="2.5" />
      </>
    ),
    phone: (
      <path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z" />
    ),
    mail: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="M3 7l9 6 9-6" />
      </>
    ),
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    train: (
      <>
        <rect x="5" y="3" width="14" height="13" rx="3" />
        <path d="M5 10h14M8 20l2-4M16 20l-2-4" />
        <circle cx="9" cy="13" r=".8" fill="currentColor" />
        <circle cx="15" cy="13" r=".8" fill="currentColor" />
      </>
    ),
    plane: (
      <path d="M10 14l-7-2v-2l7-1V4a2 2 0 0 1 4 0v5l7 1v2l-7 2v4l2 2v1l-4-1-4 1v-1l2-2z" />
    ),
    road: (
      <path d="M7 21L10 3M17 21L14 3M12 6v2M12 11v2M12 16v2" />
    ),
    temple: (
      <path d="M12 2l3 5H9zM8 7h8l1 4H7zM5 11h14v10H5zM10 21v-5h4v5" />
    ),
    hospital: (
      <>
        <rect x="3" y="4" width="18" height="17" rx="2" />
        <path d="M12 8v8M8 12h8" />
      </>
    ),
    arrow: (
      <path d="M5 12h14M13 6l6 6-6 6" />
    ),
    check: (
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    ),
    star: (
      <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" />
    ),
    ig: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
      </>
    ),
    fb: (
      <path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8z" />
    ),
    yt: (
      <>
        <rect x="2" y="5" width="20" height="14" rx="4" />
        <path d="M10 9l5 3-5 3z" fill="currentColor" />
      </>
    ),
    wa: (
      <path
        fill="currentColor"
        stroke="none"
        d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.4a.5.5 0 0 0 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.1 5.1 0 0 0 1.1 2.7 11.7 11.7 0 0 0 4.5 4c1.7.7 2.3.8 3.1.7a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.3c0-.1-.2-.2-.5-.3z"
      />
    ),
  };

  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {icons[name] || null}
    </svg>
  );
}

export function Ornament({ className = "ornament" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 72 14"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
    >
      <path d="M0 7h26M46 7h26" />
      <path d="M36 1l6 6-6 6-6-6z" />
      <circle cx="36" cy="7" r="1.6" fill="currentColor" />
    </svg>
  );
}

