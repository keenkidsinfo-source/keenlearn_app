// Ink drawing for the login title page: a paper lantern over snowy hills.
// Decorative only (aria-hidden). Colors come from the storybook tokens.
export function LoginArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 360 260" className={className} aria-hidden="true" focusable="false">
      <g fill="none" stroke="#2A2320" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        {/* moon */}
        <path d="M300 34a26 26 0 1 0 22 40 21 21 0 1 1-22-40z" fill="#F3EAD8" />
        {/* stars */}
        <path d="M58 40v10M53 45h10" />
        <path d="M232 22v8M228 26h8" />
        <path d="M118 70v8M114 74h8" />
        {/* hills */}
        <path d="M0 214c46-30 96-38 150-22s96 20 140 4 54-14 70-10" />
        <path d="M0 236c60-14 120-18 186-8s124 10 174-4" />
        {/* lantern string */}
        <path d="M180 0v58" strokeWidth="2" />
      </g>

      {/* glow */}
      <circle cx="180" cy="112" r="64" fill="#F6E3C0" opacity="0.9" />

      <g stroke="#2A2320" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        {/* cap */}
        <rect x="164" y="56" width="32" height="10" rx="3" fill="#2A2320" />
        {/* body */}
        <path d="M152 70c-14 26-14 58 0 84h56c14-26 14-58 0-84z" fill="#B5441B" />
        {/* ribs */}
        <path d="M166 72c-6 26-6 54 0 80M194 72c6 26 6 54 0 80M180 70v84" fill="none" stroke="#93360F" strokeWidth="2" />
        <path d="M152 70h56M152 154h56" fill="none" />
        {/* bottom cap + tassel */}
        <rect x="166" y="154" width="28" height="9" rx="3" fill="#2A2320" />
        <path d="M180 163v16M175 179h10l-2 12h-6z" fill="#2A2320" />
      </g>

      {/* snow */}
      <g fill="#2A2320" opacity="0.55">
        <circle cx="40" cy="120" r="2.5" /><circle cx="86" cy="160" r="2" /><circle cx="120" cy="118" r="2.5" />
        <circle cx="262" cy="96" r="2" /><circle cx="300" cy="150" r="2.5" /><circle cx="236" cy="170" r="2" />
        <circle cx="330" cy="112" r="2" /><circle cx="20" cy="176" r="2" />
      </g>
    </svg>
  )
}
