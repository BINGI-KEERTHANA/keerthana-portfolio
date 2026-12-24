import { useRef, useState, type FocusEvent, type MouseEvent, type ReactNode } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ArrowUpRight, Download, ExternalLink, FileText, MapPin } from 'lucide-react'
import { content } from '../content/data'
import { resumeConfig } from '../config/resume'
import { easings } from '../utils/motion'
import { usePageMeta } from '../hooks/usePageMeta'

function BrandIcon({ kind }: { kind: 'github' | 'gitlab' | 'linkedin' | 'email' }) {
  const common = { width: 22, height: 22, viewBox: '0 0 24 24', fill: 'currentColor', 'aria-hidden': true as const }
  if (kind === 'github') {
    return (
      <svg {...common}>
        <path d="M12 .5C5.65.5.5 5.66.5 12.02c0 5.1 3.29 9.42 7.86 10.95.58.1.79-.25.79-.56v-2.17c-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.71.08-.71 1.16.08 1.77 1.2 1.77 1.2 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.23-1.28-5.23-5.7 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.47.11-3.07 0 0 .97-.31 3.18 1.18a11.02 11.02 0 0 1 5.8 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.6.24 2.78.12 3.07.74.81 1.19 1.84 1.19 3.1 0 4.43-2.69 5.41-5.25 5.69.41.36.78 1.07.78 2.16v3.2c0 .31.21.67.8.56A11.53 11.53 0 0 0 23.5 12C23.5 5.66 18.35.5 12 .5Z" />
      </svg>
    )
  }
  if (kind === 'gitlab') {
    return (
      <svg {...common}>
        <path d="m23.6 9.59-.03-.08-3.2-8.36a.83.83 0 0 0-.83-.52.86.86 0 0 0-.46.15.86.86 0 0 0-.28.38l-2.16 6.62H7.36L5.2 1.16A.84.84 0 0 0 4.92.78a.86.86 0 0 0-.46-.15.83.83 0 0 0-.83.52L.43 9.5l-.03.09a5.9 5.9 0 0 0 1.95 6.82l.01.01.03.02 4.83 3.62 2.39 1.81 1.46 1.1c.35.27.84.27 1.19 0l1.46-1.1 2.39-1.81 4.86-3.64.01-.01a5.9 5.9 0 0 0 1.95-6.82Z" />
      </svg>
    )
  }
  if (kind === 'linkedin') {
    return (
      <svg {...common}>
        <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.41v1.56h.05c.47-.9 1.64-1.85 3.37-1.85 3.61 0 4.28 2.37 4.28 5.45v6.29ZM5.34 7.43a2.07 2.07 0 1 1 0-4.14 2.07 2.07 0 0 1 0 4.14ZM3.56 20.45h3.56V9H3.56v11.45Z" />
      </svg>
    )
  }
  return (
    <svg {...common} fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M4 6h16v12H4z" />
      <path d="m22 7-9.4 6.5a1 1 0 0 1-1.2 0L2 7" />
    </svg>
  )
}

function useTilt(reduceMotion: boolean) {
  const ref = useRef<HTMLDivElement>(null)
  const [hovered, setHovered] = useState(false)
  const [transform, setTransform] = useState('perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0px)')
  const [glow, setGlow] = useState({ x: 50, y: 50, opacity: 0 })

  const setFromPoint = (clientX: number, clientY: number) => {
    const el = ref.current
    if (!el || reduceMotion) return
    const r = el.getBoundingClientRect()
    const px = (clientX - r.left) / r.width
    const py = (clientY - r.top) / r.height
    const rotY = (px - 0.5) * 10
    const rotX = (0.5 - py) * 10
    setTransform(`perspective(900px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateY(-4px)`)
    setGlow({ x: px * 100, y: py * 100, opacity: 1 })
  }

  const onMove = (e: MouseEvent<HTMLElement>) => {
    setHovered(true)
    setFromPoint(e.clientX, e.clientY)
  }
  const onLeave = () => {
    setHovered(false)
    setTransform('perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0px)')
    setGlow((g) => ({ ...g, opacity: 0 }))
  }
  const onFocus = (e: FocusEvent<HTMLElement>) => {
    setHovered(true)
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect()
    setFromPoint(r.left + r.width / 2, r.top + r.height / 2)
    setGlow({ x: 50, y: 35, opacity: 1 })
  }

  return { ref, hovered, transform, glow, onMove, onLeave, onFocus }
}

type LinkCardProps = {
  label: string
  value: string
  href: string
  icon: ReactNode
  external?: boolean
  reduceMotion: boolean
}

function LinkCard({ label, value, href, icon, external, reduceMotion }: LinkCardProps) {
  const tilt = useTilt(reduceMotion)
  return (
    <a
      ref={tilt.ref as unknown as React.RefObject<HTMLAnchorElement>}
      href={href}
      target={external ? '_blank' : undefined}
      rel={external ? 'noreferrer' : undefined}
      className="card contact-card"
      onMouseMove={tilt.onMove as unknown as React.MouseEventHandler<HTMLAnchorElement>}
      onMouseLeave={tilt.onLeave}
      onFocus={tilt.onFocus as unknown as React.FocusEventHandler<HTMLAnchorElement>}
      onBlur={tilt.onLeave}
      style={{
        padding: '18px 20px',
        textDecoration: 'none',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 16,
        position: 'relative',
        overflow: 'hidden',
        transform: reduceMotion ? undefined : tilt.transform,
        transition: 'transform 180ms ease-out, border-color 180ms ease, box-shadow 220ms ease, background-color 180ms ease',
        borderColor: tilt.hovered ? 'rgba(125,211,252,0.55)' : 'var(--line)',
        boxShadow: tilt.hovered
          ? '0 18px 40px rgba(0,0,0,0.28), 0 0 0 1px rgba(125,211,252,0.12), 0 0 28px rgba(125,211,252,0.10)'
          : '0 1px 2px rgba(0,0,0,0.12)',
        willChange: 'transform',
        background: tilt.hovered ? 'linear-gradient(180deg, rgba(18,32,51,0.96), rgba(12,22,36,0.96))' : undefined,
      }}
    >
      <span
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(240px circle at ${tilt.glow.x}% ${tilt.glow.y}%, rgba(125,211,252,0.22), rgba(125,211,252,0.06) 28%, transparent 62%)`,
          opacity: tilt.glow.opacity,
          transition: 'opacity 180ms ease',
          pointerEvents: 'none',
        }}
      />
      <div style={{ display: 'flex', gap: 14, alignItems: 'center', minWidth: 0, position: 'relative' }}>
        <div
          style={{
            width: 44, height: 44, borderRadius: 13, display: 'grid', placeItems: 'center',
            background: tilt.hovered ? 'rgba(125,211,252,0.14)' : 'rgba(125,211,252,.08)',
            border: `1px solid ${tilt.hovered ? 'rgba(125,211,252,0.28)' : 'rgba(125,211,252,.14)'}`,
            color: tilt.hovered ? '#9be3ff' : 'var(--accent)', flex: '0 0 auto',
            transition: 'background-color 180ms ease, border-color 180ms ease, color 180ms ease',
          }}
        >
          {icon}
        </div>
        <div style={{ minWidth: 0 }}>
          <div style={{ color: 'var(--text)', fontWeight: 550, fontSize: 15 }}>{label}</div>
          <div style={{ color: 'var(--dim)', fontSize: 12.5, marginTop: 4, wordBreak: 'break-word', lineHeight: 1.5 }}>{value}</div>
        </div>
      </div>
      <motion.span
        aria-hidden="true"
        animate={reduceMotion ? undefined : { x: tilt.hovered ? 3 : 0, y: tilt.hovered ? -3 : 0, scale: tilt.hovered ? 1.05 : 1 }}
        transition={{ duration: 0.2, ease: easings.interaction }}
        style={{ color: tilt.hovered ? 'var(--accent)' : 'var(--dim)', display: 'grid', placeItems: 'center', position: 'relative', flex: '0 0 auto' }}
      >
        <ArrowUpRight size={18} />
      </motion.span>
    </a>
  )
}

function ResumeCard({ reduceMotion }: { reduceMotion: boolean }) {
  const tilt = useTilt(reduceMotion)
  return (
    <div
      ref={tilt.ref}
      className="card contact-card"
      onMouseMove={tilt.onMove as unknown as React.MouseEventHandler<HTMLDivElement>}
      onMouseLeave={tilt.onLeave}
      onFocus={tilt.onFocus as unknown as React.FocusEventHandler<HTMLDivElement>}
      onBlur={tilt.onLeave}
      style={{
        padding: '18px 20px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 16,
        position: 'relative',
        overflow: 'hidden',
        transform: reduceMotion ? undefined : tilt.transform,
        transition: 'transform 180ms ease-out, border-color 180ms ease, box-shadow 220ms ease, background-color 180ms ease',
        borderColor: tilt.hovered ? 'rgba(125,211,252,0.55)' : 'var(--line)',
        boxShadow: tilt.hovered
          ? '0 18px 40px rgba(0,0,0,0.28), 0 0 0 1px rgba(125,211,252,0.12), 0 0 28px rgba(125,211,252,0.10)'
          : '0 1px 2px rgba(0,0,0,0.12)',
        willChange: 'transform',
        background: tilt.hovered ? 'linear-gradient(180deg, rgba(18,32,51,0.96), rgba(12,22,36,0.96))' : undefined,
      }}
    >
      <span
        aria-hidden="true"
        style={{
          position: 'absolute', inset: 0,
          background: `radial-gradient(240px circle at ${tilt.glow.x}% ${tilt.glow.y}%, rgba(125,211,252,0.22), rgba(125,211,252,0.06) 28%, transparent 62%)`,
          opacity: tilt.glow.opacity, transition: 'opacity 180ms ease', pointerEvents: 'none',
        }}
      />
      <div style={{ display: 'flex', gap: 14, alignItems: 'center', minWidth: 0, position: 'relative' }}>
        <div
          style={{
            width: 44, height: 44, borderRadius: 13, display: 'grid', placeItems: 'center',
            background: tilt.hovered ? 'rgba(125,211,252,0.14)' : 'rgba(125,211,252,.08)',
            border: `1px solid ${tilt.hovered ? 'rgba(125,211,252,0.28)' : 'rgba(125,211,252,.14)'}`,
            color: tilt.hovered ? '#9be3ff' : 'var(--accent)', flex: '0 0 auto',
            transition: 'background-color 180ms ease, border-color 180ms ease, color 180ms ease',
          }}
        >
          <motion.span
            aria-hidden="true"
            animate={reduceMotion ? undefined : { y: tilt.hovered ? -2 : 0, scale: tilt.hovered ? 1.08 : 1 }}
            transition={{ duration: 0.2, ease: easings.interaction }}
            style={{ display: 'grid', placeItems: 'center' }}
          >
            <FileText size={22} />
          </motion.span>
        </div>
        <div style={{ minWidth: 0 }}>
          <div style={{ color: 'var(--text)', fontWeight: 550, fontSize: 15 }}>Resume</div>
          <div style={{ color: 'var(--dim)', fontSize: 12.5, marginTop: 4, wordBreak: 'break-word', lineHeight: 1.5 }}>
            {resumeConfig.fileName}
          </div>
        </div>
      </div>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', position: 'relative', flex: '0 0 auto' }}>
        <a
          className="btn-secondary"
          href={resumeConfig.path}
          target="_blank"
          rel="noreferrer noopener"
          style={{ padding: '10px 14px', fontSize: 13 }}
        >
          <ExternalLink size={14} /> View
        </a>
        <a
          className="btn-secondary"
          href={resumeConfig.path}
          download={resumeConfig.fileName}
          style={{ padding: '10px 14px', fontSize: 13 }}
        >
          <Download size={14} /> Download
        </a>
      </div>
    </div>
  )
}

export function ContactPage() {
  usePageMeta({ title: 'Contact', description: 'Contact Keerthana Bingi for software development opportunities, projects, and collaboration.' })
  const c = content.site.contact
  const reduceMotion = useReducedMotion() ?? false

  const items = [
    content.profile.github
      ? { label: 'GitHub', value: content.profile.github.replace(/^https?:\/\//, ''), href: content.profile.github, icon: <BrandIcon kind="github" />, external: true }
      : null,
    content.profile.gitlab
      ? { label: 'GitLab', value: content.profile.gitlab.replace(/^https?:\/\//, ''), href: content.profile.gitlab, icon: <BrandIcon kind="gitlab" />, external: true }
      : null,
    content.profile.linkedin
      ? { label: 'LinkedIn', value: content.profile.linkedin.replace(/^https?:\/\//, ''), href: content.profile.linkedin, icon: <BrandIcon kind="linkedin" />, external: true }
      : null,
    content.profile.email
      ? { label: 'Email', value: content.profile.email, href: `mailto:${content.profile.email}`, icon: <BrandIcon kind="email" /> }
      : null,
  ].filter(Boolean) as Array<{ label: string; value: string; href: string; icon: ReactNode; external?: boolean }>

  return (
    <section className="section contact-section" style={{ paddingTop: 48, paddingBottom: 56 }}>
      <div
        className="container contact-grid"
        style={{ display: 'grid', gridTemplateColumns: 'minmax(0,.9fr) minmax(0,1.1fr)', gap: 32, alignItems: 'start' }}
      >
        <div>
          <div className="eyebrow">Contact</div>
          <h1 className="section-title" style={{ marginBottom: 16 }}>{c.headline}</h1>
          <p className="section-lead" style={{ maxWidth: 520, marginBottom: 0 }}>{c.subtext}</p>
          <div style={{ marginTop: 22, display: 'flex', alignItems: 'center', gap: 10, color: 'var(--muted)' }}>
            <MapPin size={16} color="var(--accent)" /> <span>{c.location.value}</span>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 14 }}>
          {items.map((item) => (
            <LinkCard key={item.label} {...item} reduceMotion={reduceMotion} />
          ))}
          <ResumeCard reduceMotion={reduceMotion} />
        </div>
      </div>
      <style>{`
        @media (max-width: 980px){
          .contact-grid{grid-template-columns:1fr !important; gap:24px !important;}
        }
        .contact-card:focus-visible {
          outline: 2px solid var(--accent);
          outline-offset: 3px;
        }
      `}</style>
    </section>
  )
}
