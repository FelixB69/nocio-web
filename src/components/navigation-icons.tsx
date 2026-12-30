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

export function TablesIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M10.89 10.08C12.43 9.19 12.37 6.16 11.12 4.01C10.13 2.28 8.43 1.93 6.75 2.9C5.06 3.87 4.52 5.52 5.52 7.25C6.76 9.4 9.35 10.97 10.89 10.08ZM13.11 10.08C14.65 10.97 17.24 9.4 18.48 7.25C19.48 5.52 18.94 3.87 17.25 2.9C15.57 1.93 13.87 2.28 12.88 4.01C11.63 6.16 11.57 9.19 13.11 10.08ZM14.22 12C14.22 13.78 16.87 15.24 19.36 15.24C21.35 15.24 22.51 13.94 22.51 12C22.51 10.06 21.35 8.76 19.36 8.76C16.87 8.76 14.22 10.22 14.22 12ZM13.11 13.92C11.57 14.81 11.63 17.84 12.88 19.99C13.87 21.72 15.57 22.07 17.25 21.1C18.94 20.13 19.48 18.48 18.48 16.75C17.24 14.6 14.65 13.03 13.11 13.92ZM10.89 13.92C9.35 13.03 6.76 14.6 5.52 16.75C4.52 18.48 5.06 20.13 6.75 21.1C8.43 22.07 10.13 21.72 11.12 19.99C12.37 17.84 12.43 14.81 10.89 13.92ZM9.78 12C9.78 10.22 7.13 8.76 4.64 8.76C2.65 8.76 1.49 10.06 1.49 12C1.49 13.94 2.65 15.24 4.64 15.24C7.13 15.24 9.78 13.78 9.78 12Z" />
    </svg>
  );
}

export function BudgetIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path
        fillRule="evenodd"
        d="M5.5 6H18.5A3 3 0 0 1 21.5 9V17A3 3 0 0 1 18.5 20H5.5A3 3 0 0 1 2.5 17V9A3 3 0 0 1 5.5 6ZM16.5 11.2A1.8 1.8 0 1 0 16.5 14.8A1.8 1.8 0 1 0 16.5 11.2Z"
      />
    </svg>
  );
}
