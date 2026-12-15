import { useId } from "react";

export function Logo({ tamanho = 32 }) {
  const idDegrade = useId();

  return (
    <svg
      width={tamanho}
      height={tamanho}
      viewBox="0 0 64 64"
      fill="none"
      role="img"
      aria-label="Escritório PS"
    >
      <defs>
        <linearGradient id={idDegrade} x1="0" y1="64" x2="64" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#2F6BFF" />
          <stop offset="1" stopColor="#63A615" />
        </linearGradient>
      </defs>
      <path
        d="M11 18H19V28H29V36H19V46H11V36H1V28H11Z"
        stroke={`url(#${idDegrade})`}
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path d="M35 14H61V21H43V28.5H58V35.5H43V43H61V50H35Z" fill={`url(#${idDegrade})`} />
    </svg>
  );
}
