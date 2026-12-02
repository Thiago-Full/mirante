interface LogoProps {
  size?: number;
  className?: string;
}

export function Logo({ size = 28, className = '' }: LogoProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      width={size}
      height={size}
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M16 3.25 27.75 9.8v12.4L16 28.75 4.25 22.2V9.8L16 3.25Z"
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinejoin="round"
      />
      <circle cx="16" cy="16" r="5" stroke="currentColor" strokeWidth={1.75} />
      <circle cx="16" cy="16" r="1.6" fill="currentColor" />
    </svg>
  );
}