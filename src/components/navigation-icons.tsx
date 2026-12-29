interface IconProps {
  readonly className?: string;
}

export function HomeIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M4 11.5L12 4.5L20 11.5V19A1.5 1.5 0 0 1 18.5 20.5H5.5A1.5 1.5 0 0 1 4 19Z" />
    </svg>
  );
}

export function BoardIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <rect x="2.5" y="4" width="5.4" height="16" rx="2.7" />
      <rect x="9.3" y="4" width="5.4" height="11" rx="2.7" />
      <rect x="16.1" y="4" width="5.4" height="7.5" rx="2.7" />
    </svg>
  );
}

export function GuestsIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <circle cx="8.5" cy="8" r="3.7" />
      <path d="M2 20C2 15.5 4.5 13.3 8.5 13.3S15 15.5 15 20Z" />
      <circle cx="17" cy="9" r="3" />
      <path d="M17 20H22C22 16 20.3 14 17 14C16.5 14 16.1 14 15.7 14.1C16.6 15.6 17 17.6 17 20Z" />
    </svg>
  );
}
