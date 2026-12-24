export function ContactEnvelopeFallback() {
  return (
    <div
      aria-hidden="true"
      style={{
        width: '100%',
        maxWidth: 420,
        height: 320,
        position: 'relative',
        display: 'grid',
        placeItems: 'center',
      }}
    >
      {/* Orbital rings */}
      <div
        style={{
          position: 'absolute',
          width: 300,
          height: 300,
          borderRadius: '50%',
          border: '1px solid rgba(125,211,252,0.28)',
          transform: 'rotateX(68deg) rotateZ(-12deg)',
          boxShadow: '0 0 30px rgba(125,211,252,0.06)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: 240,
          height: 240,
          borderRadius: '50%',
          border: '1px solid rgba(139,92,246,0.22)',
          transform: 'rotateX(68deg) rotateZ(18deg)',
        }}
      />

      {/* Communication nodes */}
      {[
        { top: '14%', left: '72%', size: 8 },
        { top: '28%', left: '18%', size: 7 },
        { top: '72%', left: '78%', size: 7 },
        { top: '76%', left: '20%', size: 6 },
        { top: '10%', left: '46%', size: 6 },
      ].map((n, i) => (
        <span
          key={i}
          style={{
            position: 'absolute',
            top: n.top,
            left: n.left,
            width: n.size,
            height: n.size,
            borderRadius: '50%',
            background: '#7dd3fc',
            boxShadow: '0 0 12px rgba(125,211,252,0.75)',
            opacity: 0.9,
          }}
        />
      ))}

      {/* Envelope SVG (recognizable) */}
      <svg
        width="240"
        height="180"
        viewBox="0 0 240 180"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ position: 'relative', zIndex: 2, filter: 'drop-shadow(0 18px 30px rgba(0,0,0,0.28))' }}
      >
        <defs>
          <linearGradient id="envBody" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#244d69" />
            <stop offset="100%" stopColor="#15324a" />
          </linearGradient>
          <linearGradient id="envFlap" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2f6284" />
            <stop offset="100%" stopColor="#1b3f5a" />
          </linearGradient>
        </defs>
        {/* Body */}
        <rect x="22" y="48" width="196" height="120" rx="10" fill="url(#envBody)" stroke="rgba(125,211,252,0.35)" strokeWidth="1.5" />
        {/* Inner pocket */}
        <path d="M22 168 L120 98 L218 168" fill="#122b40" stroke="rgba(125,211,252,0.18)" strokeWidth="1" />
        {/* Side folds */}
        <path d="M22 58 L96 112 L22 160 Z" fill="#193a55" opacity="0.9" />
        <path d="M218 58 L144 112 L218 160 Z" fill="#193a55" opacity="0.9" />
        {/* Flap */}
        <path d="M22 58 L120 128 L218 58 L120 18 Z" fill="url(#envFlap)" stroke="rgba(125,211,252,0.45)" strokeWidth="1.5" />
        {/* Seal */}
        <circle cx="120" cy="98" r="11" fill="#163a55" stroke="#7dd3fc" strokeWidth="1.5" />
        <circle cx="120" cy="98" r="4" fill="#7dd3fc" opacity="0.9" />
        {/* Subtle glow line */}
        <path d="M40 150 L200 150" stroke="rgba(125,211,252,0.15)" strokeWidth="1" />
      </svg>
    </div>
  )
}
