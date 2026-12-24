import { Suspense, lazy } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ArrowRight, Download, Github, Gitlab, Linkedin, Mail, MapPin } from 'lucide-react'
import { Link, useOutletContext } from 'react-router-dom'
import { content, projects, getSkillById } from '../content/data'
import { TechnologyIcon } from '../components/ui/TechnologyIcon'
import { ProjectCard3D } from '../components/ui/ProjectCard3D'
import { Conditional3DRenderer } from '../components/ui/ThreeDErrorBoundary'
import { FallbackOrbitalGraphic, OrbitalScenePlaceholder } from '../components/3d/OrbitalStaticFallback'
import { ContactEnvelopeFallback } from '../components/3d/ContactEnvelopeFallback'
import { useShouldRender3D } from '../hooks/useWebGL'
import { useInView } from '../hooks/useInView'
import { easings } from '../utils/motion'
import { resumeConfig } from '../config/resume'
import { usePageMeta } from '../hooks/usePageMeta'

const HomeOrbitalSceneCanvas = lazy(() =>
  import('../components/3d/HomeOrbitalScene').then((m) => ({
    default: m.HomeOrbitalSceneCanvas,
  })),
)

const ContactEnvelopeSceneCanvas = lazy(() =>
  import('../components/3d/ContactEnvelopeScene').then((m) => ({
    default: m.ContactEnvelopeSceneCanvas,
  })),
)

const reveal = {
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.15 },
  transition: { duration: 0.55, ease: easings.entrance },
} as const

export function HomePage() {
  usePageMeta({
    title: 'Keerthana Bingi — Software Developer',
    description: 'Software Developer building secure, intelligent software across full-stack, applied AI, and open-source projects.',
  })
  const outlet = useOutletContext<{ recruiterMode?: boolean } | undefined>()
  const recruiterMode = outlet?.recruiterMode ?? false
  const reducedMotion = useReducedMotion()
  const animate = !(reducedMotion || recruiterMode)
  const { shouldRender } = useShouldRender3D()
  const [heroCanvasRef, heroInView] = useInView<HTMLDivElement>('220px')
  const [contactCanvasRef, contactInView] = useInView<HTMLDivElement>('180px')
  const canRender3D = shouldRender && !recruiterMode
  const canRenderContact3D = shouldRender && !recruiterMode && !reducedMotion
  const hero = content.site.hero

  const previewSkillIds = content.skillsPresentation.defaultView.groups
    .flatMap((g) => g.skillIds)
    .slice(0, 16)

  const socialLinkStyle = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    color: 'var(--dim)',
    textDecoration: 'none',
    padding: '6px 12px',
    borderRadius: 999,
    border: '1px solid var(--line)',
    background: 'rgba(148,163,184,.04)',
    transition: 'color 180ms ease, background 180ms ease',
    willChange: 'color, background',
    cursor: 'pointer',
  }

  return (
    <>
      {/* HERO */}
      <section style={{ padding: '40px 0 32px', position: 'relative', overflow: 'hidden' }}>
        <div className="container hero-grid" style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0,1.05fr) minmax(0,.95fr)',
          gap: 24,
          alignItems: 'center',
          minHeight: 'min(700px, calc(100dvh - 150px))',
        }}>
          <motion.div
            initial={animate ? { opacity: 0, y: 24 } : false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: easings.entrance }}
          >
            <div className="eyebrow" style={{ marginBottom: 14 }}>{hero.eyebrow}</div>
            <h1
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(3rem, 6vw, 4.5rem)',
                lineHeight: 1.02,
                letterSpacing: '-0.035em',
                margin: '0 0 12px',
                fontWeight: 800,
              }}
            >
              {hero.headline}
            </h1>
            <div
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(1.625rem, 2.4vw, 2rem)',
                fontWeight: 600,
                color: 'var(--accent)',
                margin: '0 0 14px',
                letterSpacing: '-0.01em',
              }}
            >
              {hero.role}
            </div>
            <p style={{ color: 'var(--text)', lineHeight: 1.5, maxWidth: 720, margin: '0 0 10px', fontSize: 'clamp(1.05rem, 1.6vw, 1.25rem)', fontWeight: 500 }}>
              {hero.tagline}
            </p>
            <p style={{ color: 'var(--muted)', lineHeight: 1.8, maxWidth: 640, margin: '0 0 18px', fontSize: 16 }}>
              {hero.subheadline}
            </p>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 24 }}>
              <Link
                to="/projects"
                className="btn btn-primary"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}
              >
                Explore Projects <ArrowRight size={16} />
              </Link>
              <a
                href={resumeConfig.path}
                download={resumeConfig.fileName}
                className="btn btn-secondary"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}
              >
                <Download size={16} /> {resumeConfig.downloadLabel}
              </a>
            </div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 20 }}>
              {[
                { href: content.profile.github, label: 'GitHub', icon: Github },
                { href: content.profile.gitlab, label: 'GitLab', icon: Gitlab },
                { href: content.profile.linkedin, label: 'LinkedIn', icon: Linkedin },
                { href: content.profile.email ? `mailto:${content.profile.email}` : null, label: 'Email', icon: Mail },
              ].flatMap((s) => (s.href ? [{ ...s, href: s.href }] : [])).map((s) => {
                const Icon = s.icon
                return (
                  <a
                    key={s.label}
                    href={s.href}
                    target={s.label === 'Email' ? undefined : '_blank'}
                    rel={s.label === 'Email' ? undefined : 'noreferrer'}
                    style={socialLinkStyle}
                    className="social-link"
                    aria-label={s.label}
                  >
                    <Icon size={15} />
                    <span style={{ fontSize: 13 }}>{s.label}</span>
                  </a>
                )
              })}
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', color: 'var(--dim)', fontSize: 13 }}>
              <MapPin size={14} /> {content.profile.location}
            </div>
          </motion.div>

          <motion.div
            initial={animate ? { opacity: 0, scale: 0.96, y: 18 } : false}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.1, ease: easings.entrance }}
            className="hero-canvas-shell"
            ref={heroCanvasRef}
          >
            {canRender3D ? (
              <Conditional3DRenderer shouldRender={canRender3D} fallback={<FallbackOrbitalGraphic />}>
                <Suspense fallback={<OrbitalScenePlaceholder />}>
                  <HomeOrbitalSceneCanvas
                    active={heroInView}
                    style={{ width: '100%', height: '100%' }}
                  />
                </Suspense>
              </Conditional3DRenderer>
            ) : (
              <FallbackOrbitalGraphic />
            )}
          </motion.div>
        </div>
      </section>

      {/* ABOUT */}
      <section className="section" id="about">
        <motion.div
          className="container two-col"
          style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', gap: 36, alignItems: 'start' }}
          {...reveal}
        >
          <div>
            <div className="eyebrow">About</div>
            <h2 className="section-title">
              Practical engineering.
              <br />
              Clear communication.
            </h2>
            <p style={{ color: 'var(--muted)', lineHeight: 1.9, fontSize: 17, margin: '0 0 18px' }}>
              {content.site.about.long[1]}
            </p>
            <p style={{ color: 'var(--muted)', lineHeight: 1.9, fontSize: 17, margin: 0 }}>
              {content.site.about.long[2]}
            </p>
          </div>
          <div className="about-cards" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            {[
              { t: 'Full-stack', d: 'React, TypeScript, FastAPI, Flask, REST APIs' },
              { t: 'Android', d: 'Kotlin, Jetpack Compose, Capacitor, ADB workflows' },
              { t: 'Applied AI', d: 'ML systems, ONNX TTS, audio analysis, responsible AI' },
              { t: 'Security & Systems', d: 'DNS/networking, privacy-first design, safe tooling' },
            ].map((c, i) => (
              <motion.div
                key={c.t}
                className="card"
                style={{ padding: 24 }}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: i * 0.07, ease: easings.entrance }}
                whileHover={animate ? { y: -4, borderColor: 'rgba(125,211,252,.35)' } : undefined}
              >
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 20, marginBottom: 8 }}>{c.t}</div>
                <div style={{ color: 'var(--dim)', lineHeight: 1.7, fontSize: 14 }}>{c.d}</div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* FEATURED PROJECTS */}
      <section className="section" id="projects">
        <div className="container">
          <motion.div
            style={{ display: 'flex', justifyContent: 'space-between', gap: 20, alignItems: 'end', marginBottom: 28, flexWrap: 'wrap' }}
            {...reveal}
          >
            <div>
              <div className="eyebrow">Selected Work</div>
              <h2 className="section-title">Projects</h2>
              <p className="section-lead">
                Explore my work across software development, artificial intelligence, and cyber security.
              </p>
            </div>
            <Link
              to="/projects"
              style={{ color: 'var(--muted)', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 8 }}
            >
              View all projects <ArrowRight size={16} />
            </Link>
          </motion.div>
          <div
            className="projects-grid"
            style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0,1fr))', gap: 24 }}
          >
            {projects.slice(0, 3).map((p, i) => (
              <ProjectCard3D key={p.id} project={p} index={i} priority={i === 0} />
            ))}
          </div>
        </div>
      </section>

      {/* SKILLS PREVIEW */}
      <section className="section">
        <div className="container">
          <motion.div
            style={{ display: 'flex', justifyContent: 'space-between', gap: 20, alignItems: 'end', marginBottom: 28, flexWrap: 'wrap' }}
            {...reveal}
          >
            <div>
              <div className="eyebrow">Technical Skills</div>
              <h2 className="section-title">A living technology map.</h2>
              <p className="section-lead">
                Technologies I use to build software, connected to the projects and work behind them.
              </p>
            </div>
            <Link
              to="/skills"
              style={{ color: 'var(--muted)', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 8 }}
            >
              Explore skill map <ArrowRight size={16} />
            </Link>
          </motion.div>
          <motion.div
            className="card"
            style={{ padding: 28 }}
            initial={{ opacity: 0, y: 26 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.55, ease: easings.entrance }}
          >
            <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'center' }}>
              {previewSkillIds.map((id, i) => {
                const s = getSkillById(id)
                return (
                  <motion.div
                    key={id}
                    initial={{ opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.35, delay: Math.min(i, 10) * 0.035, ease: easings.entrance }}
                    whileHover={animate ? { y: -4, scale: 1.04 } : undefined}
                  >
                    <Link
                      to={`/skills?skill=${id}`}
                      style={{
                        textDecoration: 'none',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 7,
                        padding: '10px 14px',
                        borderRadius: 14,
                        background: 'rgba(148,163,184,.04)',
                        border: '1px solid var(--line)',
                        transition: 'border-color .2s ease, box-shadow .2s ease, background .2s ease',
                        minWidth: 84,
                      }}
                      className="skill-preview-tile"
                    >
                      <TechnologyIcon skillId={id} size={36} label={s?.name || id} />
                      <span style={{ color: 'var(--text)', fontSize: 12, fontWeight: 500, textAlign: 'center', whiteSpace: 'nowrap' }}>
                        {s?.name || id}
                      </span>
                    </Link>
                  </motion.div>
                )
              })}
              <Link
                to="/skills"
                style={{
                  textDecoration: 'none',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                  padding: '10px 14px',
                  borderRadius: 14,
                  background: 'var(--accent-soft)',
                  border: '1px solid rgba(125,211,252,.55)',
                  color: 'var(--accent)',
                  minWidth: 84,
                  minHeight: 76,
                }}
              >
                <span style={{ fontSize: 12, fontWeight: 600 }}>View all</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* EXPERIENCE PREVIEW */}
      <section className="section" style={{ paddingTop: 56 }}>
        <div className="container">
          <motion.div {...reveal}>
            <div className="eyebrow">Experience</div>
            <h2 className="section-title">Professional Journey</h2>
            <p className="section-lead" style={{ margin: '0 0 28px' }}>
              Curated highlights from professional experience.
            </p>
          </motion.div>

          <div className="experience-preview-grid">
            {/* Swecha Telangana Card */}
            <div
              className="card"
              style={{
                padding: 24,
                background: 'var(--card)',
                borderRadius: 16,
                border: '1px solid var(--line)',
                height: '100%',
              }}
            >
              <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start', marginBottom: 16 }}>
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
                    flexShrink: 0,
                    boxShadow: '0 6px 18px rgba(0,0,0,.12)',
                  }}
                >
                  <img
                    src="/icons/orgs/swecha.png"
                    alt="Swecha Telangana logo"
                    width={60}
                    height={40}
                    loading="lazy"
                    style={{ display: 'block', maxWidth: '100%', maxHeight: '100%', width: 'auto', height: 'auto', objectFit: 'contain' }}
                  />
                </div>
                <div>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 600, marginBottom: 4 }}>
                    Swecha Telangana
                  </div>
                  <div style={{ color: 'var(--text)', fontSize: 14, marginBottom: 2 }}>Software Developer Intern</div>
                  <div style={{ color: 'var(--dim)', fontSize: 12 }}>July 2026 – Present</div>
                </div>
              </div>
              <p style={{ color: 'var(--muted)', fontSize: 14, lineHeight: 1.75, margin: '0 0 16px' }}>
                Full-stack development, open-source collaboration, software testing and secure engineering across production-style web systems.
              </p>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                {['python', 'fastapi', 'react', 'typescript', 'postgresql', 'redis', 'socket-io'].map((id) => {
                  const s = getSkillById(id)
                  return (
                    <span key={id} title={s?.name || id} style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                      <TechnologyIcon skillId={id} size={28} label={s?.name || id} />
                    </span>
                  )
                })}
              </div>
            </div>

            {/* Infosys Springboard Card */}
            <div
              className="card"
              style={{
                padding: 24,
                background: 'var(--card)',
                borderRadius: 16,
                border: '1px solid var(--line)',
                height: '100%',
              }}
            >
              <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start', marginBottom: 16 }}>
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
                    flexShrink: 0,
                    boxShadow: '0 6px 18px rgba(0,0,0,.12)',
                  }}
                >
                  <img
                    src="/icons/orgs/infosys.svg"
                    alt="Infosys Springboard logo"
                    width={60}
                    height={40}
                    loading="lazy"
                    style={{ display: 'block', maxWidth: '100%', maxHeight: '100%', width: 'auto', height: 'auto', objectFit: 'contain' }}
                  />
                </div>
                <div>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 600, marginBottom: 4 }}>
                    Infosys Springboard
                  </div>
                  <div style={{ color: 'var(--text)', fontSize: 14, marginBottom: 2 }}>Machine Learning Intern</div>
                  <div style={{ color: 'var(--dim)', fontSize: 12 }}>December 2025 – February 2026</div>
                </div>
              </div>
              <p style={{ color: 'var(--muted)', fontSize: 14, lineHeight: 1.75, margin: '0 0 16px' }}>
                Predictive modelling, scientific data analysis and exoplanet habitability research for the ExoHabitAI-Vision project.
              </p>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                {['python', 'machine-learning'].map((id) => {
                  const s = getSkillById(id)
                  return (
                    <span key={id} title={s?.name || id} style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                      <TechnologyIcon skillId={id} size={28} label={s?.name || id} />
                    </span>
                  )
                })}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', marginTop: 28 }}>
            <Link
              to="/experience"
              className="btn btn-secondary"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}
            >
              View Full Experience <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* CONTACT CTA - Premium Split Layout */}
      <section className="section" style={{ paddingTop: 24, paddingBottom: 48 }}>
        <div className="container">
          <div className="contact-preview-grid">
            {/* Left Column */}
            <div>
              <div className="eyebrow" style={{ marginBottom: 12 }}>LET'S CONNECT</div>
              <h2
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 'clamp(2rem, 3.2vw, 3rem)',
                  margin: '0 0 16px',
                  letterSpacing: '-.02em',
                  lineHeight: 1.15,
                }}
              >
                Let's create something meaningful.
              </h2>
              <p
                style={{
                  color: 'var(--muted)',
                  margin: '0 0 24px',
                  lineHeight: 1.8,
                  fontSize: 'clamp(1rem, 1.1vw, 1.125rem)',
                  maxWidth: 560,
                }}
              >
                Open to software development opportunities, innovative projects and professional collaboration.
              </p>
              <Link
                to="/contact"
                className="btn btn-primary"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}
              >
                Get in Touch <ArrowRight size={16} />
              </Link>
            </div>

            {/* Right Column - single communication illustration state */}
            <div
              ref={contactCanvasRef}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 320, position: 'relative' }}
            >
              {canRenderContact3D ? (
                <Conditional3DRenderer shouldRender={canRenderContact3D} fallback={<ContactEnvelopeFallback />}>
                  <Suspense
                    fallback={
                      <div style={{ width: '100%', maxWidth: 420, height: 320, display: 'grid', placeItems: 'center' }}>
                        <ContactEnvelopeFallback />
                      </div>
                    }
                  >
                    <ContactEnvelopeSceneCanvas
                      active={contactInView}
                      style={{ width: '100%', maxWidth: 460, height: 340 }}
                    />
                  </Suspense>
                </Conditional3DRenderer>
              ) : (
                <ContactEnvelopeFallback />
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
