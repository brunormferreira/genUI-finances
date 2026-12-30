type LogoMarkProps = {
  className?: string;
};

export function LogoMark({ className }: LogoMarkProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient
          id="genui-logo-gradient"
          x1="6"
          y1="4"
          x2="58"
          y2="60"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#6EE7B7" />
          <stop offset="0.5" stopColor="#34D399" />
          <stop offset="1" stopColor="#0D9488" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="17" fill="url(#genui-logo-gradient)" />
      <rect
        x="1"
        y="1"
        width="62"
        height="62"
        rx="16"
        stroke="white"
        strokeOpacity="0.22"
        strokeWidth="2"
      />
      <rect
        x="14"
        y="34"
        width="8"
        height="15"
        rx="4"
        fill="#065F46"
        fillOpacity="0.45"
      />
      <rect
        x="28"
        y="25"
        width="8"
        height="24"
        rx="4"
        fill="#065F46"
        fillOpacity="0.7"
      />
      <rect x="42" y="16" width="8" height="33" rx="4" fill="#065F46" />
      <path
        d="M17.5 12.5L19 16.5L23 18L19 19.5L17.5 23.5L16 19.5L12 18L16 16.5L17.5 12.5Z"
        fill="white"
      />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className ?? ''}`}>
      <LogoMark className="h-8 w-8 shrink-0 drop-shadow-[0_0_18px_rgba(52,211,153,0.25)]" />
      <span className="text-[15px] font-semibold tracking-tight text-zinc-50">
        GenUI <span className="font-normal text-zinc-400">Finances</span>
      </span>
    </span>
  );
}
