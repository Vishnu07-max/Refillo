interface KiranaMascotProps {
  mood?: 'happy' | 'surprised' | 'wink';
  className?: string;
}

export function KiranaMascot({ mood = 'happy', className = 'w-20 h-20' }: KiranaMascotProps) {
  return (
    <svg
      viewBox="0 0 120 112"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="REFILLO Kirana shop mascot"
    >
      {/* Offset retro shadow */}
      <rect x="23" y="47" width="80" height="53" rx="20" fill="#172C22" />

      {/* Cute yellow shop body */}
      <rect
        x="18"
        y="42"
        width="80"
        height="53"
        rx="20"
        fill="#FFD34E"
        stroke="#172C22"
        strokeWidth="5"
      />

      {/* Rosy blush cheeks */}
      <ellipse cx="32" cy="78" rx="6" ry="3.5" fill="#EE6C3B" fillOpacity="0.45" />
      <ellipse cx="84" cy="78" rx="6" ry="3.5" fill="#EE6C3B" fillOpacity="0.45" />

      {/* Striped scalloped awning */}
      <path
        d="M17 16H99L107 40C107 46.5 101.8 51.5 95.5 51.5C89.2 51.5 84 46.5 84 40C84 46.5 78.8 51.5 72.5 51.5C66.2 51.5 61 46.5 61 40C61 46.5 55.8 51.5 49.5 51.5C43.2 51.5 38 46.5 38 40C38 46.5 32.8 51.5 26.5 51.5C20.2 51.5 15 46.5 15 40L17 16Z"
        fill="#FFFCF2"
        stroke="#172C22"
        strokeWidth="5"
        strokeLinejoin="round"
      />
      {/* Stripe 1 - Coral */}
      <path
        d="M17 16H36L38 40C38 46.5 32.8 51.5 26.5 51.5C20.2 51.5 15 46.5 15 40L17 16Z"
        fill="#EE6C3B"
        stroke="#172C22"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      {/* Stripe 2 - Mustard */}
      <path
        d="M36 16H59L61 40C61 46.5 55.8 51.5 49.5 51.5C43.2 51.5 38 46.5 38 40L36 16Z"
        fill="#FFD34E"
        stroke="#172C22"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      {/* Stripe 3 - Cream White */}
      <path
        d="M59 16H81L84 40C84 46.5 78.8 51.5 72.5 51.5C66.2 51.5 61 46.5 61 40L59 16Z"
        fill="#FFFCF2"
        stroke="#172C22"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      {/* Stripe 4 - Coral */}
      <path
        d="M81 16H99L107 40C107 46.5 101.8 51.5 95.5 51.5C89.2 51.5 84 46.5 84 40L81 16Z"
        fill="#EE6C3B"
        stroke="#172C22"
        strokeWidth="4"
        strokeLinejoin="round"
      />

      {/* Round spectacles */}
      <circle cx="43" cy="67" r="12.5" fill="#FFFCF2" stroke="#172C22" strokeWidth="4.5" />
      <circle cx="73" cy="67" r="12.5" fill="#FFFCF2" stroke="#172C22" strokeWidth="4.5" />
      <line x1="55.5" y1="67" x2="60.5" y2="67" stroke="#172C22" strokeWidth="4.5" />
      <line x1="30" y1="64" x2="19" y2="61" stroke="#172C22" strokeWidth="4" strokeLinecap="round" />
      <line x1="86" y1="64" x2="97" y2="61" stroke="#172C22" strokeWidth="4" strokeLinecap="round" />

      {/* Eyes by mood */}
      {mood === 'wink' ? (
        <>
          <circle cx="43" cy="67" r="4.5" fill="#172C22" />
          <circle cx="44.8" cy="65" r="1.4" fill="#FFFCF2" />
          <path d="M67 68C69 64 77 64 79 68" stroke="#172C22" strokeWidth="4" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="43" cy="67" r={mood === 'surprised' ? 4.2 : 4.8} fill="#172C22" />
          <circle cx="73" cy="67" r={mood === 'surprised' ? 4.2 : 4.8} fill="#172C22" />
          <circle cx="44.8" cy="65" r="1.5" fill="#FFFCF2" />
          <circle cx="74.8" cy="65" r="1.5" fill="#FFFCF2" />
        </>
      )}

      {/* Mouth by mood */}
      {mood === 'surprised' ? (
        <circle cx="58" cy="83" r="4.5" fill="#172C22" />
      ) : (
        <path
          d="M50 81C53 86.5 63 86.5 66 81"
          stroke="#172C22"
          strokeWidth="4"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}
