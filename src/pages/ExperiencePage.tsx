import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { ExternalLink } from 'lucide-react'
import { experiences, projects, skills } from '../content/data'
import { projectLogo } from '../utils/projectPresentation'
import { easings } from '../utils/motion'
import { TechnologyIcon } from '../components/ui/TechnologyIcon'
import { usePageMeta } from '../hooks/usePageMeta'

type ExperiencePresentation = (typeof experiences)[number]

const ORG_LOGOS: Record<string, { src: string; alt: string; className?: string }> = {
  'swecha-internship': { src: '/icons/orgs/swecha.png', alt: 'Swecha logo' },
  'infosys-springboard-virtual-internship': { src: '/icons/orgs/infosys.svg', alt: 'Infosys logo' },
}

function OrganizationLogo({ experience }: { experience: ExperiencePresentation }) {
  const logo = ORG_LOGOS[experience.id]
  if (!logo) return null
  return (
    <div
      style={{
        width: 76,
        height: 56,
        borderRadius: 14,
        background: '#ffffff',
        border: '1px solid rgba(148,163,184,.25)',
        display: 'grid',
        placeItems: 'center',
        padding: 8,
        flex: '0 0 auto',
        boxShadow: '0 6px 18px rgba(0,0,0,.12)',
      }}
    >
      <img
        src={logo.src}
        alt={logo.alt}
        width={60}
        height={40}
        loading="lazy"
        style={{ display: 'block', maxWidth: '100%', maxHeight: '100%', width: 'auto', height: 'auto', objectFit: 'contain' }}
      />
    </div>
  )
}

function ExperienceCard({ experience, index }: { experience: ExperiencePresentation; index: number }) {
  const relatedProjects = (experience.relatedProjectIds || [])
    .map((id) => projects.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p))

  return (
    <motion.article
      className="card experience-card"
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.55, delay: index * 0.08, ease: easings.entrance }}
      whileHover={{ y: -4, borderColor: 'rgba(125,211,252,.38)' }}
      style={{ padding: 'clamp(22px, 3vw, 32px)', position: 'relative' }}
    >
      <motion.span
        aria-hidden="true"
        initial={{ scale: 0, opacity: 0 }}
        whileInView={{ scale: 1, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.4, delay: 0.12 + index * 0.08, ease: easings.entrance }}
        style={{
          position: 'absolute',
          left: -35,
          top: 38,
          width: 16,
          height: 16,
          borderRadius: '50%',
          background: '#0b111b',
          border: '2px solid var(--accent)',
          boxShadow: '0 0 0 4px rgba(125,211,252,.12)',
        }}
      />

      <div
        className="experience-header"
        style={{ display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap', marginBottom: 20 }}
      >
        <OrganizationLogo experience={experience} />
        <div style={{ flex: '1 1 260px', minWidth: 0 }}>
          <div style={{ color: 'var(--text)', fontSize: 16, fontWeight: 600, marginBottom: 3 }}>
            {experience.organization}
          </div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.35rem, 2.2vw, 1.75rem)', margin: 0 }}>
            {experience.role}
          </h2>
        </div>
        <span
          style={{
            color: 'var(--accent)',
            fontFamily: 'var(--font-mono)',
            fontSize: 12.5,
            letterSpacing: '.02em',
            padding: '7px 12px',
            borderRadius: 999,
            border: '1px solid rgba(125,211,252,.32)',
            background: 'var(--accent-soft)',
            whiteSpace: 'nowrap',
          }}
        >
          {experience.period}
        </span>
      </div>

      <p style={{ color: 'var(--muted)', lineHeight: 1.8, margin: '0 0 20px', fontSize: 15 }}>
        {experience.summary}
      </p>

      <div
        style={{
          fontFamily: 'var(--font-mono)',
          fontSize: 11,
          color: 'var(--dim)',
          letterSpacing: '.12em',
          marginBottom: 10,
          textTransform: 'uppercase',
        }}
      >
        Key responsibilities
      </div>
      <ul
        style={{
          margin: '0 0 22px',
          paddingLeft: 20,
          color: 'var(--muted)',
          lineHeight: 1.85,
          fontSize: 14.5,
        }}
      >
        {experience.highlights.map((h) => (
          <li key={h} style={{ marginBottom: 4 }}>{h}</li>
        ))}
      </ul>

      {experience.technologies.length > 0 && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          {experience.technologies.map((tech) => {
            const skillId = skills.find(
              (s) => s.id === tech.toLowerCase() || s.name.toLowerCase() === tech.toLowerCase(),
            )?.id
            return (
              <span
                key={tech}
                title={tech}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: skillId ? '6px 10px 6px 7px' : '7px 11px',
                  borderRadius: 11,
                  border: '1px solid var(--line)',
                  background: 'rgba(148,163,184,.04)',
                  color: 'var(--muted)',
                  fontSize: 12.5,
                }}
              >
                {skillId && (
                  <span
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: 7,
                      background: '#ffffff',
                      display: 'grid',
                      placeItems: 'center',
                      padding: 2,
                      flex: '0 0 auto',
                    }}
                  >
                    <TechnologyIcon skillId={skillId} size={20} label={tech} />
                  </span>
                )}
                {tech}
              </span>
            )
          })}
        </div>
      )}

      {relatedProjects.length > 0 && (
        <div
          style={{
            marginTop: 22,
            paddingTop: 18,
            borderTop: '1px solid var(--line)',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            flexWrap: 'wrap',
          }}
        >
          <span
            style={{
              color: 'var(--dim)',
              fontSize: 11.5,
              fontFamily: 'var(--font-mono)',
              letterSpacing: '.1em',
              textTransform: 'uppercase',
            }}
          >
            Related project
          </span>
          {relatedProjects.map((p) => (
            <motion.div key={p.id} whileHover={{ x: 3 }} transition={{ duration: 0.2, ease: easings.interaction }}>
              <Link to={`/projects/${p.slug}`} className="experience-related-project">
                <img
                  src={projectLogo(p.id)}
                  alt=""
                  width={28}
                  height={28}
                  loading="lazy"
                  style={{ width: 28, height: 28, borderRadius: 8, flex: '0 0 auto' }}
                />
                <span>{p.cardTitle || p.name}</span>
                <ExternalLink size={14} aria-hidden="true" />
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </motion.article>
  )
}

export function ExperiencePage() {
  usePageMeta({ title: 'Experience', description: 'Professional experience and contributions by Keerthana Bingi.' })
  return (
    <section className="section" style={{ paddingTop: 56 }}>
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: easings.entrance }}
        >
          <div className="eyebrow">Experience</div>
          <h1 className="section-title" style={{ fontSize: 'clamp(2rem, 3.6vw, 3rem)' }}>
            Professional Experience
          </h1>
          <p className="section-lead">
            Internship experience and open-source contributions across collaborative software projects.
          </p>
        </motion.div>

        <div style={{ position: 'relative', paddingLeft: 35, marginTop: 36 }}>
          <motion.span
            aria-hidden="true"
            initial={{ scaleY: 0 }}
            whileInView={{ scaleY: 1 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.9, ease: easings.entrance }}
            style={{
              position: 'absolute',
              left: 7,
              top: 14,
              bottom: 14,
              width: 2,
              transformOrigin: 'top',
              background:
                'linear-gradient(180deg, rgba(125,211,252,.75), rgba(125,211,252,.35) 55%, rgba(125,211,252,.18))',
            }}
          />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            {experiences.map((e, index) => (
              <ExperienceCard key={e.id} experience={e} index={index} />
            ))}
          </div>
        </div>
      </div>
      <style>{`
        .experience-related-project {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          padding: 8px 13px;
          border-radius: 11px;
          border: 1px solid var(--line);
          background: rgba(148,163,184,.04);
          color: var(--text);
          text-decoration: none;
          font-size: 13.5;
          font-weight: 500;
          transition: border-color .2s ease, background .2s ease, box-shadow .2s ease;
        }
        .experience-related-project:hover,
        .experience-related-project:focus-visible {
          border-color: rgba(125,211,252,.5);
          background: var(--accent-soft);
          box-shadow: 0 0 18px rgba(125,211,252,.12);
          outline: none;
        }
        @media (max-width: 600px) {
          .experience-header { gap: 12px !important; }
        }
      `}</style>
    </section>
  )
}

export default ExperiencePage
