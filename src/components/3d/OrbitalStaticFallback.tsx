/**
 * Static SVG fallback for the homepage orbital scene.
 * Deliberately has no Three.js / R3F imports so it can render instantly
 * when WebGL is unavailable, reduced motion is preferred, or the scene is loading.
 */
export function FallbackOrbitalGraphic({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className="orbital-fallback"
      style={{
        width: '100%',
        height: '100%',
        minHeight: compact ? 240 : 320,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <svg
        viewBox="0 0 520 520"
        style={{ width: 'min(100%, 480px)', height: 'auto', filter: 'drop-shadow(0 20px 60px rgba(125,211,252,.12))' }}
        role="img"
        aria-label="Abstract orbital technology sculpture with cyan and amber rings"
      >
        <defs>
          <radialGradient id="orbital-core-grad" cx="35%" cy="30%">
            <stop offset="0%" stopColor="#E2F6FF" />
            <stop offset="42%" stopColor="#7DD3FC" />
            <stop offset="100%" stopColor="#17384A" />
          </radialGradient>
          <radialGradient id="orbital-glow-grad" cx="50%" cy="50%">
            <stop offset="0%" stopColor="#7DD3FC" stopOpacity=".35" />
            <stop offset="100%" stopColor="#7DD3FC" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="260" cy="260" r="210" fill="url(#orbital-glow-grad)" />
        <ellipse cx="260" cy="260" rx="210" ry="88" fill="none" stroke="#7DD3FC" strokeOpacity=".45" />
        <ellipse cx="260" cy="260" rx="175" ry="72" fill="none" stroke="#F59E0B" strokeOpacity=".34" transform="rotate(58 260 260)" />
        <ellipse cx="260" cy="260" rx="140" ry="58" fill="none" stroke="#CBD5E1" strokeOpacity=".22" transform="rotate(118 260 260)" />
        <polygon points="260,126 356,212 318,338 202,338 164,212" fill="url(#orbital-core-grad)" fillOpacity=".16" stroke="#7DD3FC" strokeOpacity=".65" />
        <polygon points="260,156 328,222 298,318 222,318 192,222" fill="url(#orbital-core-grad)" fillOpacity=".32" stroke="#E2F6FF" strokeOpacity=".35" />
        <circle cx="260" cy="252" r="34" fill="url(#orbital-core-grad)" />
        <circle cx="260" cy="252" r="52" fill="none" stroke="#7DD3FC" strokeOpacity=".35" strokeDasharray="4 6" />
        <circle cx="456" cy="296" r="7" fill="#F59E0B" />
        <circle cx="144" cy="164" r="6" fill="#7DD3FC" />
        <circle cx="386" cy="418" r="5" fill="#CBD5E1" />
        <circle cx="94" cy="322" r="5" fill="#7DD3FC" />
        <text x="404" y="162" fill="#94A3B8" fontSize="12" fontFamily="IBM Plex Mono, monospace">systems</text>
        <text x="48" y="394" fill="#94A3B8" fontSize="12" fontFamily="IBM Plex Mono, monospace">security</text>
        <text x="388" y="438" fill="#94A3B8" fontSize="12" fontFamily="IBM Plex Mono, monospace">applied AI</text>
      </svg>
    </div>
  )
}

export function OrbitalScenePlaceholder({ label = 'Preparing interactive scene' }: { label?: string }) {
  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <FallbackOrbitalGraphic />
      <span
        style={{
          position: 'absolute',
          bottom: 8,
          left: '50%',
          transform: 'translateX(-50%)',
          fontFamily: 'var(--font-mono)',
          fontSize: 11,
          letterSpacing: '.12em',
          textTransform: 'uppercase',
          color: 'var(--dim)',
          whiteSpace: 'nowrap',
        }}
      >
        {label}
      </span>
    </div>
  )
}

export default FallbackOrbitalGraphic
