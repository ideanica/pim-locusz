export function WhatsAppIcon({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M6.6 17.4 4 20l.6-3.5A8 8 0 1 1 12 20a8 8 0 0 1-4-1.1Z"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.2 9.1c.3-.5.7-.5 1-.4l.7 1.4c.1.3 0 .5-.2.7l-.5.5c.4 1 1.2 1.8 2.2 2.2l.5-.5c.2-.2.4-.3.7-.2l1.4.7c.1.3.1.7-.4 1-.6.4-1.5.5-2.5.1-1.4-.5-2.6-1.7-3.1-3.1-.4-1-.3-1.9.2-2.4Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function XIcon({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M5 4.5h3.1l4 5.3 4.6-5.3H20l-6.2 7 6.7 8h-3.1l-4.4-5.7L7.5 19.5H4.2l6.7-7.5L5 4.5Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function InstagramIcon({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3.6" y="3.6" width="16.8" height="16.8" rx="5" stroke="currentColor" strokeWidth="1.9" />
      <circle cx="12" cy="12" r="3.9" stroke="currentColor" strokeWidth="1.9" />
      <circle cx="17" cy="7" r="1.2" fill="currentColor" />
    </svg>
  );
}

export function CartIcon({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M3 4.5h2.1a1 1 0 0 1 .98.8L6.6 8m0 0 1.36 7.1a1.6 1.6 0 0 0 1.57 1.3h7.9a1.6 1.6 0 0 0 1.57-1.27L20.4 8.6a1 1 0 0 0-.98-1.2H6.6Z"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="9.6" cy="20" r="1.35" fill="currentColor" />
      <circle cx="17.6" cy="20" r="1.35" fill="currentColor" />
    </svg>
  );
}

export function GearIcon({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M 9.17 5.16 L 10.21 4.82 L 9.75 2.98 L 14.25 2.98 L 13.79 4.82 L 14.83 5.16 L 14.83 5.16 L 15.81 5.66 L 16.79 4.03 L 19.97 7.21 L 18.34 8.19 L 18.84 9.17 L 18.84 9.17 L 19.18 10.21 L 21.02 9.75 L 21.02 14.25 L 19.18 13.79 L 18.84 14.83 L 18.84 14.83 L 18.34 15.81 L 19.97 16.79 L 16.79 19.97 L 15.81 18.34 L 14.83 18.84 L 14.83 18.84 L 13.79 19.18 L 14.25 21.02 L 9.75 21.02 L 10.21 19.18 L 9.17 18.84 L 9.17 18.84 L 8.19 18.34 L 7.21 19.97 L 4.03 16.79 L 5.66 15.81 L 5.16 14.83 L 5.16 14.83 L 4.82 13.79 L 2.98 14.25 L 2.98 9.75 L 4.82 10.21 L 5.16 9.17 L 5.16 9.17 L 5.66 8.19 L 4.03 7.21 L 7.21 4.03 L 8.19 5.66 L 9.17 5.16 Z" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="12" cy="12" r="3.15" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

export function MoonIcon({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M20.4 14.7A8.6 8.6 0 0 1 9.3 3.6a8.7 8.7 0 1 0 11.1 11.1Z"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function SearchIcon({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="10.6" cy="10.6" r="6.4" stroke="currentColor" strokeWidth="2.4" />
      <path
        d="m15.5 15.5 4 4"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function HeartIcon({ filled = true, className = '' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill={filled ? 'url(#heartGrad)' : 'none'}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="heartGrad" x1="4" y1="4" x2="20" y2="21" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFB6DE" />
          <stop offset="1" stopColor="#FF71BE" />
        </linearGradient>
      </defs>
      <path
        d="M12 20.4c-.4 0-.8-.14-1.12-.4C6.4 16.3 3 13.5 3 9.72 3 6.9 5.2 4.7 8 4.7c1.6 0 3.04.74 4 1.9a5.03 5.03 0 0 1 4-1.9c2.8 0 5 2.2 5 5.02 0 3.78-3.4 6.58-7.88 10.28-.32.26-.72.4-1.12.4Z"
        stroke={filled ? 'none' : '#FF9AD5'}
        strokeWidth={filled ? 0 : 1.8}
      />
    </svg>
  );
}

export function ChevronIcon({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="m9.5 5.5 6.4 6.5-6.4 6.5"
        stroke="currentColor"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ListIcon({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="5" cy="7" r="1.5" fill="currentColor" />
      <circle cx="5" cy="12" r="1.5" fill="currentColor" />
      <circle cx="5" cy="17" r="1.5" fill="currentColor" />
      <path
        d="M9.5 7h9M9.5 12h9M9.5 17h9"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function GridIcon({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3.4" y="3.4" width="7.3" height="7.3" rx="2" stroke="currentColor" strokeWidth="2.2" />
      <rect x="13.3" y="3.4" width="7.3" height="7.3" rx="2" stroke="currentColor" strokeWidth="2.2" />
      <rect x="3.4" y="13.3" width="7.3" height="7.3" rx="2" stroke="currentColor" strokeWidth="2.2" />
      <rect x="13.3" y="13.3" width="7.3" height="7.3" rx="2" stroke="currentColor" strokeWidth="2.2" />
    </svg>
  );
}

export function ColumnsIcon({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3.4" y="3.4" width="7.9" height="7.3" rx="2" stroke="currentColor" strokeWidth="2.2" />
      <rect x="12.7" y="3.4" width="7.9" height="7.3" rx="2" stroke="currentColor" strokeWidth="2.2" />
      <rect x="3.4" y="13.3" width="7.9" height="7.3" rx="2" stroke="currentColor" strokeWidth="2.2" />
      <rect x="12.7" y="13.3" width="7.9" height="7.3" rx="2" stroke="currentColor" strokeWidth="2.2" />
    </svg>
  );
}

export function SidebarIcon({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3.4" y="4" width="17.2" height="16" rx="4.2" stroke="currentColor" strokeWidth="2" />
      <path d="M9.7 4.6v14.8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M6.6 9h.02M6.6 12h.02M6.6 15h.02" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
    </svg>
  );
}

export function StarFive({ color = '#FFD46E', outline = '#F4B94E', className = '', style }) {
  return (
    <svg className={className} style={style} viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 3.1 14.5 8.6l5.9.6-4.4 4 1.2 5.8L12 16l-5.2 3 1.2-5.8-4.4-4 5.9-.6L12 3.1Z"
        fill={color}
        stroke={outline}
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function SparkleFour({ color = '#E4C6FF', outline = '#B183F0', className = '', style }) {
  return (
    <svg className={className} style={style} viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 2.2c.6 5.2 4.6 9.2 9.8 9.8-5.2.6-9.2 4.6-9.8 9.8-.6-5.2-4.6-9.2-9.8-9.8 5.2-.6 9.2-4.6 9.8-9.8Z"
        fill={color}
        stroke={outline}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// Bintang berlapis untuk nama toko di top bar: isi pink, garis dalam lavender,
// dan outline paling luar putih.
const STAR_PATH = "M12 .6 14.821 8.117 22.937 8.446 16.565 13.483 18.76 21.304 12 16.8 5.24 21.304 7.435 13.483 1.063 8.446 9.179 8.117Z";

export function BrandStar({ className = '', style }) {
  return (
    <svg className={className} style={style} viewBox="0 0 24 24" aria-hidden="true">
      <path d={STAR_PATH} fill="#ffffff" stroke="#ffffff" strokeWidth="1.6" strokeLinejoin="round" />
      <path d={STAR_PATH} fill="#cdb4f6" transform="translate(12 12) scale(.86) translate(-12 -12)" />
      <path d={STAR_PATH} fill="#f77fbe" transform="translate(12 12) scale(.68) translate(-12 -12)" />
    </svg>
  );
}

export function StatusIcons() {
  return (
    <svg className="status-icons" viewBox="0 0 74 15" fill="none" aria-hidden="true">
      <rect x="0" y="9.6" width="2.6" height="4" rx="1.1" fill="currentColor" />
      <rect x="4.4" y="6.8" width="2.6" height="6.8" rx="1.1" fill="currentColor" />
      <rect x="8.8" y="4" width="2.6" height="9.6" rx="1.1" fill="currentColor" />
      <rect x="13.2" y="1.2" width="2.6" height="12.4" rx="1.1" fill="currentColor" />
      <path
        d="M20.6 6.6a11 11 0 0 1 13.6 0M22.6 9.2a8 8 0 0 1 9.6 0M24.8 11.7a5 5 0 0 1 5.2 0"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="27.4" cy="13.7" r="1.15" fill="currentColor" />
      <rect x="43.4" y="1.2" width="25" height="11.6" rx="3.4" stroke="currentColor" strokeWidth="1.7" />
      <rect x="45.8" y="3.6" width="20.2" height="6.8" rx="2" fill="currentColor" />
      <path d="M70.4 5v4a2.4 2.4 0 0 0 0-4Z" fill="currentColor" />
    </svg>
  );
}

export function SunIcon({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.8" />
      <path d="M12 2v2.2M12 19.8V22M4.93 4.93l1.56 1.56m11.02 11.02 1.56 1.56M2 12h2.2m15.6 0H22M4.93 19.07l1.56-1.56M17.51 6.49l1.56-1.56" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
    </svg>
  );
}

export function GoogleIcon({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09Z" fill="#4285F4" />
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23Z" fill="#34A853" />
      <path d="M5.84 14.09a6.6 6.6 0 0 1 0-4.18V7.07H2.18a11 11 0 0 0 0 9.86l3.66-2.84Z" fill="#FBBC05" />
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38Z" fill="#EA4335" />
    </svg>
  );
}

export function CategoryAllIcon({ className = '' }) {
  return <svg className={className} viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="2" fill="currentColor"/><rect x="14" y="3" width="7" height="7" rx="2" fill="currentColor"/><rect x="3" y="14" width="7" height="7" rx="2" fill="currentColor"/><rect x="14" y="14" width="7" height="7" rx="2" fill="currentColor"/></svg>;
}
export function GamepadIcon({ className = '' }) {
  return <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6.8 8h10.4a4 4 0 0 1 3.9 4.9l-.8 3.4a2.5 2.5 0 0 1-4.1 1.3l-2-1.8h-4.4l-2 1.8a2.5 2.5 0 0 1-4.1-1.3l-.8-3.4A4 4 0 0 1 6.8 8Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/><path d="M7.5 10.5v4m-2-2h4m6.2-.8h.01m2.2 2h.01" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>;
}
export function VoucherIcon({ className = '' }) {
  return <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 6.5A1.5 1.5 0 0 1 5.5 5h13A1.5 1.5 0 0 1 20 6.5v3a2.5 2.5 0 0 0 0 5v3a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5v-3a2.5 2.5 0 0 0 0-5v-3Z" stroke="currentColor" strokeWidth="1.8"/><path d="M9 8.5v7m6-7v7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeDasharray="1.5 2"/></svg>;
}
export function AppsIcon({ className = '' }) {
  return <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="3" stroke="currentColor" strokeWidth="1.8"/><path d="M9 7h6m-6 4h6m-6 4h3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/><circle cx="17" cy="16" r="1" fill="currentColor"/></svg>;
}
export function PhoneCreditIcon({ className = '' }) { return <svg className={className} viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="2.5" width="11" height="19" rx="2.5" fill="currentColor"/><rect x="8.5" y="5" width="7" height="11.5" rx="1" fill="#fff"/><circle cx="12" cy="18.7" r=".9" fill="#fff"/></svg>; }
export function StreamingIcon({ className = '' }) { return <svg className={className} viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3" fill="currentColor"/><path d="m10 9 5 3-5 3V9Z" fill="#fff"/></svg>; }
export function EducationIcon({ className = '' }) { return <svg className={className} viewBox="0 0 24 24" aria-hidden="true"><path d="m2.5 9 9.5-5 9.5 5-9.5 5-9.5-5Z" fill="currentColor"/><path d="M6 11v5c3.5 2.8 8.5 2.8 12 0v-5l-6 3.2L6 11Z" fill="currentColor"/><path d="M21.5 9v6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>; }
export function EditingIcon({ className = '' }) { return <svg className={className} viewBox="0 0 24 24" aria-hidden="true"><path d="m4 16.5-.8 4.3 4.3-.8L19 8.5a2.8 2.8 0 0 0-4-4L4 16.5Z" fill="currentColor"/><path d="m13.5 6.5 4 4" stroke="#fff" strokeWidth="1.8" strokeLinecap="round"/></svg>; }
export function DesignIcon({ className = '' }) { return <svg className={className} viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 1 0 0 18h1.2a2 2 0 0 0 1.4-3.4 1.6 1.6 0 0 1 1.1-2.7H18a3 3 0 0 0 3-3c0-5-4-8.9-9-8.9Z" fill="currentColor"/><circle cx="7.5" cy="10" r="1.2" fill="#fff"/><circle cx="11" cy="7" r="1.2" fill="#fff"/><circle cx="15.5" cy="8.5" r="1.2" fill="#fff"/></svg>; }
export function MusicIcon({ className = '' }) { return <svg className={className} viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V5l11-2v13h-2V5.7l-7 1.3V18H9Z" fill="currentColor"/><ellipse cx="6" cy="18" rx="3.5" ry="2.7" fill="currentColor"/><ellipse cx="17" cy="16" rx="3.5" ry="2.7" fill="currentColor"/></svg>; }
export function WalletIcon({ className = '' }) { return <svg className={className} viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6.5h15a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a3 3 0 0 1-3-3v-11a3 3 0 0 1 3-3h13v3H4Z" fill="currentColor"/><path d="M15 12h6v4h-6a2 2 0 1 1 0-4Z" fill="#fff"/><circle cx="16" cy="14" r=".8" fill="currentColor"/></svg>; }
export function MoreCategoryIcon({ className = '' }) { return <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="5" cy="12" r="1.4" fill="currentColor"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/><circle cx="19" cy="12" r="1.4" fill="currentColor"/></svg>; }

export function ArrowRightIcon({ className = '' }) {
  return <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4.5 12h15m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

export function ArrowLeftIcon({ className = '' }) {
  return <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M19.5 12h-15m6 6-6-6 6-6" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

export function ExternalLinkIcon({ className = '' }) {
  return <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M13 5h6v6m0-6-9 9" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" /><path d="M18 13v5a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

export function AlertIcon({ className = '' }) {
  return <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3.6 21 19H3l9-15.4Z" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" /><path d="M12 9.4v4.3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /><circle cx="12" cy="16.4" r="1.1" fill="currentColor" /></svg>;
}

export function MinusIcon({ className = '' }) {
  return <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /></svg>;
}

export function PlusIcon({ className = '' }) {
  return <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 5v14m-7-7h14" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /></svg>;
}

export function CloseIcon({ className = '' }) {
  return <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m7 7 10 10M17 7 7 17" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /></svg>;
}

export function DownloadIcon({ className = '' }) {
  return <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 4v11m0 0 4-4m-4 4-4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /><path d="M5 18h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>;
}

export function GreetingSun({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 100 100" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id="greetingSunGlow" cx="38%" cy="32%" r="72%">
          <stop offset="0" stopColor="#FFF7A8" />
          <stop offset=".48" stopColor="#FFD94A" />
          <stop offset="1" stopColor="#FF9D1C" />
        </radialGradient>
        <clipPath id="greetingSunFaceClip">
          <circle cx="50" cy="50" r="30" />
        </clipPath>
        <filter id="greetingSunOutline" x="-25%" y="-25%" width="150%" height="150%">
          <feMorphology in="SourceAlpha" operator="dilate" radius="1.5" result="dilated" />
          <feFlood floodColor="#ffffff" result="white" />
          <feComposite in="white" in2="dilated" operator="in" result="outline" />
          <feComposite in="outline" in2="SourceAlpha" operator="out" result="outlineOnly" />
          <feMerge>
            <feMergeNode in="outlineOnly" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <g filter="url(#greetingSunOutline)">
        <g fill="#FFB52E" fillOpacity=".98">
          <path d="M50 7.5 52.8 15.5 51.8 24h-3.6l-1-8.5Z" />
          <path d="M50 7.5 52.8 15.5 51.8 24h-3.6l-1-8.5Z" transform="rotate(45 50 50)" />
          <path d="M50 7.5 52.8 15.5 51.8 24h-3.6l-1-8.5Z" transform="rotate(90 50 50)" />
          <path d="M50 7.5 52.8 15.5 51.8 24h-3.6l-1-8.5Z" transform="rotate(135 50 50)" />
          <path d="M50 7.5 52.8 15.5 51.8 24h-3.6l-1-8.5Z" transform="rotate(180 50 50)" />
          <path d="M50 7.5 52.8 15.5 51.8 24h-3.6l-1-8.5Z" transform="rotate(225 50 50)" />
          <path d="M50 7.5 52.8 15.5 51.8 24h-3.6l-1-8.5Z" transform="rotate(270 50 50)" />
          <path d="M50 7.5 52.8 15.5 51.8 24h-3.6l-1-8.5Z" transform="rotate(315 50 50)" />
        </g>
        <circle cx="50" cy="50" r="30" fill="url(#greetingSunGlow)" />
      </g>
      <g clipPath="url(#greetingSunFaceClip)">
        <circle cx="50" cy="50" r="23" fill="#FFE77A" fillOpacity=".72" transform="translate(8 3)" />
      </g>
      {/* inner cream line */}
      <circle cx="50" cy="50" r="27.6" fill="none" stroke="#fffaf0" strokeOpacity=".92" strokeWidth="1.6" />
    </svg>
  );
}

export function GreetingMoon({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 100 100" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="greetingMoonFace" x1="24" y1="16" x2="80" y2="88" gradientUnits="userSpaceOnUse">
          <stop stopColor="#fff7ec" />
          <stop offset=".52" stopColor="#f0daff" />
          <stop offset="1" stopColor="#cdb2f2" />
        </linearGradient>
        <mask id="greetingMoonCut">
          <rect width="100" height="100" fill="#fff" />
          <circle cx="67" cy="37" r="30" fill="#000" />
        </mask>
      </defs>
      <circle cx="49" cy="51" r="35" fill="url(#greetingMoonFace)" stroke="#fffaf3" strokeWidth="2.5" mask="url(#greetingMoonCut)" />
      <path d="M77 25.5l1.7 4.3 4.3 1.7-4.3 1.7L77 37.5l-1.7-4.3-4.3-1.7 4.3-1.7 1.7-4.3Z" fill="#fffaf0" opacity=".92" />
      <circle cx="86" cy="47" r="2.1" fill="#fffaf0" opacity=".75" />
      <circle cx="70" cy="82" r="1.6" fill="#fffaf0" opacity=".6" />
    </svg>
  );
}
