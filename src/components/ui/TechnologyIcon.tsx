import { type ImgHTMLAttributes } from 'react'

/**
 * TechnologyIcon - Renders official technology logos from local SVG assets.
 * Uses Devicon/Simple Icons official SVGs bundled in public/icons/tech/
 * Preserves original multicolor brand logos without currentColor overrides.
 */

interface TechnologyIconProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> {
  /** Skill ID from the content data (matches filename in public/icons/tech/) */
  skillId: string
  /** Display size in pixels (default: 40) */
  size?: number
  /** Selected/active state for highlighting */
  selected?: boolean
  /** Accessible label (defaults to skill name) */
  label?: string
  /** Additional CSS class */
  className?: string
}

/** Mapping of skill IDs to their display names for accessibility */
const SKILL_NAMES: Record<string, string> = {
  python: 'Python',
  typescript: 'TypeScript',
  javascript: 'JavaScript',
  java: 'Java',
  kotlin: 'Kotlin',
  sql: 'SQL',
  'html-css': 'HTML5 & CSS3',
  react: 'React',
  vite: 'Vite',
  'tailwind-css': 'Tailwind CSS',
  'three-js': 'Three.js',
  flask: 'Flask',
  fastapi: 'FastAPI',
  'rest-api-design': 'REST API',
  postgresql: 'PostgreSQL',
  sqlite: 'SQLite',
  sqlalchemy: 'SQLAlchemy',
  alembic: 'Alembic',
  redis: 'Redis',
  'socket-io': 'Socket.IO',
  'jwt-auth': 'JWT',
  android: 'Android',
  'jetpack-compose': 'Jetpack Compose',
  capacitor: 'Capacitor',
  adb: 'ADB',
  'dns-networking': 'DNS / Networking',
  'application-security': 'Application Security',
  'privacy-by-design': 'Privacy by Design',
  'machine-learning': 'Machine Learning',
  numpy: 'NumPy',
  pandas: 'pandas',
  matplotlib: 'Matplotlib',
  opencv: 'OpenCV',
  'onnx-runtime': 'ONNX Runtime',
  'speech-synthesis': 'Speech Synthesis',
  'indic-language-processing': 'Indic Language Processing',
  'audio-signal-analysis': 'Audio Signal Analysis',
  gradio: 'Gradio',
  'tensorflow-keras': 'TensorFlow / Keras',
  nltk: 'NLTK',
  'data-provenance': 'Data Provenance',
  containerization: 'Docker',
  'deployment-configuration': 'Deployment',
  'software-testing': 'Software Testing',
  'technical-documentation': 'Technical Documentation',
  'git-github-gitlab': 'Git / GitHub / GitLab',
  internationalization: 'Internationalization',
  linux: 'Linux',
}

/** Skills that have official multicolor SVG assets in public/icons/tech/ */
const HAS_OFFICIAL_SVG = new Set([
  'python', 'typescript', 'javascript', 'java', 'kotlin', 'sql',
  'html-css', 'react', 'vite', 'tailwind-css', 'three-js',
  'flask', 'fastapi', 'rest-api-design', 'sqlalchemy', 'redis',
  'socket-io', 'postgresql', 'sqlite',
  'machine-learning', 'numpy', 'pandas', 'matplotlib', 'opencv',
  'speech-synthesis', 'tensorflow-keras', 'nltk',
  'android', 'jetpack-compose', 'capacitor', 'adb',
  'git-github-gitlab', 'docker', 'linux', 'vs-code',
  'jupyter-notebook', 'postman',
  'containerization', 'deployment-configuration',
  'technical-documentation', 'dns-networking',
  'indic-language-processing',
])

/** Fallback for skills without official SVG - renders a simple colored circle with initials */
function FallbackIcon({ skillId, size = 40, selected = false }: { skillId: string; size?: number; selected?: boolean }) {
  const name = SKILL_NAMES[skillId] || skillId
  const initials = name
    .split(/[\s/&]+/)
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 3)

  // Generate a consistent color from skillId
  let hash = 0
  for (let i = 0; i < skillId.length; i++) {
    hash = skillId.charCodeAt(i) + ((hash << 5) - hash)
  }
  const hue = Math.abs(hash) % 360
  const bgColor = `hsl(${hue}, 65%, 45%)`

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      role="img"
      aria-label={name}
      style={{
        display: 'block',
        borderRadius: '12px',
        transition: 'transform 0.2s ease, filter 0.2s ease, box-shadow 0.2s ease',
        filter: selected ? 'drop-shadow(0 0 8px rgba(125, 211, 252, 0.6))' : 'none',
        transform: selected ? 'scale(1.05)' : 'scale(1)',
        background: bgColor,
      }}
    >
      <rect width="100" height="100" rx="12" fill={bgColor} />
      <text
        x="50%"
        y="58%"
        dominantBaseline="middle"
        textAnchor="middle"
        fill="#fff"
        fontSize="28"
        fontWeight="bold"
        fontFamily="IBM Plex Mono, monospace"
      >
        {initials}
      </text>
    </svg>
  )
}

export function TechnologyIcon({
  skillId,
  size = 40,
  selected = false,
  label,
  className,
  style,
  ...props
}: TechnologyIconProps) {
  const displayName = SKILL_NAMES[skillId] || skillId
  const ariaLabel = label || displayName
  const hasOfficial = HAS_OFFICIAL_SVG.has(skillId)

  if (hasOfficial) {
    // Use official SVG asset - render as <img> to preserve original multicolor
    return (
      <img
        src={`/icons/tech/${skillId}.svg`}
        alt={ariaLabel}
        width={size}
        height={size}
        loading="lazy"
        decoding="async"
        style={{
          display: 'block',
          borderRadius: '12px',
          transition: 'transform 0.2s ease, filter 0.2s ease, box-shadow 0.2s ease',
          filter: selected ? 'drop-shadow(0 0 8px rgba(125, 211, 252, 0.6))' : 'none',
          transform: selected ? 'scale(1.05)' : 'scale(1)',
          ...style,
        }}
        className={className}
        {...props}
      />
    )
  }

  // Fallback for skills without official SVG
  return <FallbackIcon skillId={skillId} size={size} selected={selected} />
}

// Helper exports intentionally omitted: this file exports only the component for fast refresh.