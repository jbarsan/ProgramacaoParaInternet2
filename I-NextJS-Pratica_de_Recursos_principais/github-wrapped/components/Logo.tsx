/*
 * Logo vetorial do GitHub Wrapped nas cores do sistema (#00ABE4, #E9F1FA e #FFFFFF),
 * combinando barras de stories no topo com o símbolo de código </>.
 */
export function Logo({ size = 36 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect width="64" height="64" rx="16" fill="#00ABE4" />
      <rect x="12" y="10" width="11" height="4" rx="2" fill="#FFFFFF" />
      <rect
        x="26"
        y="10"
        width="12"
        height="4"
        rx="2"
        fill="#E9F1FA"
        fillOpacity="0.75"
      />
      <rect
        x="41"
        y="10"
        width="11"
        height="4"
        rx="2"
        fill="#E9F1FA"
        fillOpacity="0.45"
      />
      <path
        d="M23 26L15 34L23 42"
        stroke="#FFFFFF"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M41 26L49 34L41 42"
        stroke="#FFFFFF"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M35 23L29 45"
        stroke="#E9F1FA"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </svg>
  );
}
