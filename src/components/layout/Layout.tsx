import { Component, Suspense, useEffect, useState, type ReactNode } from 'react'
import { NavLink, useLocation, useOutlet } from 'react-router-dom'
import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import { Menu, X, Moon, Sun, Eye, Sparkles, Github, Linkedin, Gitlab, Mail } from 'lucide-react'
import { content } from '../../content/data'

class RouteErrorBoundary extends Component<
  { resetKey: string; children: ReactNode },
  { error: Error | null }
> {
  state = { error: null as Error | null }
  static getDerivedStateFromError(error: Error) {
    return { error }
  }
  componentDidUpdate(prev: { resetKey: string }) {
    if (prev.resetKey !== this.props.resetKey && this.state.error) this.setState({ error: null })
  }
  render() {
    if (this.state.error) {
      return (
        <div className="route-loading" role="alert" style={{ padding: 40, textAlign: 'center', minHeight: '40vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <p style={{ marginBottom: 12, color: 'var(--text)' }}>This page could not be loaded.</p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
            <button className="btn-secondary" onClick={() => this.setState({ error: null })}>
              Try again
            </button>
            <button className="btn-secondary" onClick={() => window.location.reload()}>
              Reload page
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

function RouteFrame({ children }: { children: ReactNode }) {
  // CSS animation starts at near-visible opacity to avoid the prior AnimatePresence opacity-0 blank-screen trap.
  return (
    <div className="route-transition" style={{ minHeight: '40vh' }}>
      {children}
    </div>
  )
}

const navItems = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/skills', label: 'Skills' },
  { to: '/projects', label: 'Projects' },
  { to: '/experience', label: 'Experience' },
  { to: '/contact', label: 'Contact' },
]

export function Layout() {
  const [open, setOpen] = useState(false)
  const [theme, setTheme] = useState<'dark' | 'light'>(
    () => (localStorage.getItem('theme') as 'dark' | 'light') || 'dark',
  )
  const [recruiter, setRecruiter] = useState(() => localStorage.getItem('recruiterMode') === '1')
  const loc = useLocation()
  const outlet = useOutlet({ recruiterMode: recruiter })

  useEffect(() => {
    setOpen(false)
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior })
  }, [loc.pathname])
  useEffect(() => {
    document.documentElement.classList.toggle('light', theme === 'light')
    localStorage.setItem('theme', theme)
  }, [theme])
  useEffect(() => {
    localStorage.setItem('recruiterMode', recruiter ? '1' : '0')
  }, [recruiter])

  return (
    <MotionConfig reducedMotion={recruiter ? 'always' : 'user'}>
      <div
        className={recruiter ? 'recruiter-mode' : ''}
        style={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column' }}
      >
        <a className="skip-link" href="#main">Skip to content</a>
        <header style={{ position: 'fixed', top: 18, left: 0, right: 0, zIndex: 50, padding: '0 16px' }}>
          <div
            className="container"
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '14px 20px',
              border: '1px solid var(--line)',
              background: 'var(--nav-bg)',
              backdropFilter: 'blur(14px)',
              borderRadius: 18,
            }}
          >
            <NavLink
              to="/"
              style={{
                textDecoration: 'none',
                fontFamily: 'var(--font-display)',
                fontWeight: 700,
                letterSpacing: '.04em',
                color: 'var(--text)',
                fontSize: 15,
              }}
            >
              KEERTHANA BINGI
            </NavLink>
            <nav aria-label="Primary" style={{ display: 'flex', gap: 22, alignItems: 'center' }} className="desktop-nav">
              {navItems.map((n) => (
                <NavLink
                  key={n.to}
                  to={n.to}
                  end={n.to === '/'}
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                  style={({ isActive }) => ({ color: isActive ? 'var(--text)' : 'var(--dim)' })}
                >
                  {n.label}
                </NavLink>
              ))}
            </nav>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <button
                className="chip desktop-nav"
                aria-pressed={recruiter}
                aria-label="Toggle recruiter mode"
                onClick={() => setRecruiter((v) => !v)}
                title="Toggle recruiter mode"
              >
                {recruiter ? <Eye size={14} /> : <Sparkles size={14} />}
                <span style={{ marginLeft: 6 }}>{recruiter ? 'Recruiter' : 'Immersive'}</span>
              </button>
              <button
                className="chip"
                aria-label="Toggle theme"
                onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              >
                {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
              </button>
              <button
                className="mobile-toggle chip"
                aria-label={open ? 'Close menu' : 'Open menu'}
                aria-expanded={open}
                onClick={() => setOpen((v) => !v)}
              >
                {open ? <X size={16} /> : <Menu size={16} />}
              </button>
            </div>
          </div>
          <AnimatePresence>
            {open && (
              <motion.div
                className="container mobile-menu"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
                style={{
                  marginTop: 10,
                  padding: 18,
                  border: '1px solid var(--line)',
                  background: 'var(--bg2)',
                  borderRadius: 18,
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {navItems.map((n) => (
                    <NavLink
                      key={n.to}
                      to={n.to}
                      end={n.to === '/'}
                      style={({ isActive }) => ({
                        color: isActive ? 'var(--accent)' : 'var(--text)',
                        textDecoration: 'none',
                        fontSize: 15,
                        padding: '6px 0',
                      })}
                    >
                      {n.label}
                    </NavLink>
                  ))}
                  <button
                    className="chip"
                    style={{ justifyContent: 'center', width: 'fit-content' }}
                    aria-pressed={recruiter}
                    onClick={() => setRecruiter((v) => !v)}
                  >
                    {recruiter ? 'Recruiter mode: on' : 'Recruiter mode: off'}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </header>

        <main id="main" style={{ paddingTop: 112, flex: '1 0 auto' }}>
          <RouteErrorBoundary resetKey={loc.pathname}>
            <Suspense fallback={<div className="route-loading">Loading page...</div>}>
              <RouteFrame key={loc.pathname}>{outlet}</RouteFrame>
            </Suspense>
          </RouteErrorBoundary>
        </main>

        <footer style={{ borderTop: '1px solid var(--line)', padding: '32px 0', flexShrink: 0 }}>
          <div
            className="container"
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              gap: 24,
              flexWrap: 'wrap',
              alignItems: 'center',
            }}
          >
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: 8 }}>
                Keerthana Bingi
              </div>
              <div style={{ color: 'var(--dim)', fontSize: 14 }}>
                Building intelligent. Designing secure. Creating impact.
              </div>
            </div>
            <div style={{ display: 'flex', gap: 14, alignItems: 'center', color: 'var(--muted)' }}>
              {content.profile.github && (
                <a
                  href={content.profile.github}
                  aria-label="GitHub"
                  target="_blank"
                  rel="noreferrer noopener"
                  className="social-icon"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '6px 12px',
                    borderRadius: 999,
                    border: '1px solid var(--line)',
                    background: 'rgba(148,163,184,.04)',
                    color: 'var(--dim)',
                    textDecoration: 'none',
                    transition: 'background 180ms ease, color 180ms ease, box-shadow 180ms ease',
                    willChange: 'background, color, box-shadow',
                    cursor: 'pointer',
                  }}
                >
                  <Github size={18} />
                </a>
              )}
              {content.profile.gitlab && (
                <a
                  href={content.profile.gitlab}
                  aria-label="GitLab"
                  target="_blank"
                  rel="noreferrer noopener"
                  className="social-icon"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '6px 12px',
                    borderRadius: 999,
                    border: '1px solid var(--line)',
                    background: 'rgba(148,163,184,.04)',
                    color: 'var(--dim)',
                    textDecoration: 'none',
                    transition: 'background 180ms ease, color 180ms ease, box-shadow 180ms ease',
                    willChange: 'background, color, box-shadow',
                    cursor: 'pointer',
                  }}
                >
                  <Gitlab size={18} />
                </a>
              )}
              {content.profile.linkedin && (
                <a
                  href={content.profile.linkedin}
                  aria-label="LinkedIn"
                  target="_blank"
                  rel="noreferrer noopener"
                  className="social-icon"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '6px 12px',
                    borderRadius: 999,
                    border: '1px solid var(--line)',
                    background: 'rgba(148,163,184,.04)',
                    color: 'var(--dim)',
                    textDecoration: 'none',
                    transition: 'background 180ms ease, color 180ms ease, box-shadow 180ms ease',
                    willChange: 'background, color, box-shadow',
                    cursor: 'pointer',
                  }}
                >
                  <Linkedin size={18} />
                </a>
              )}
              {content.profile.email && (
                <a
                  href={`mailto:${content.profile.email}`}
                  aria-label="Email"
                  className="social-icon"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '6px 12px',
                    borderRadius: 999,
                    border: '1px solid var(--line)',
                    background: 'rgba(148,163,184,.04)',
                    color: 'var(--dim)',
                    textDecoration: 'none',
                    transition: 'background 180ms ease, color 180ms ease, box-shadow 180ms ease',
                    willChange: 'background, color, box-shadow',
                    cursor: 'pointer',
                  }}
                >
                  <Mail size={18} />
                </a>
              )}
            </div>
            <div style={{ color: 'var(--dim)', fontSize: 13 }}>
              © 2026 Keerthana Bingi. All rights reserved.
            </div>
          </div>
        </footer>
        <style>{`
          .mobile-toggle { display: none; }
          .mobile-menu { display: none; }
          @media (max-width: 980px) {
            .desktop-nav { display: none !important; }
            .mobile-toggle { display: inline-flex !important; }
            .mobile-menu { display: block !important; }
          }
          .recruiter-mode * { animation: none !important; transition: none !important; scroll-behavior: auto !important; }
          .social-icon { display: inline-flex; align-items: center; gap: 6; padding: 6px 12px; border-radius: 999; border: 1px solid var(--line); background: rgba(148,163,184,.04); color: var(--dim); text-decoration: none; transition: background 180ms ease, color 180ms ease, box-shadow 180ms ease; will-change: background, color, box-shadow; cursor: pointer; }
          .social-icon:hover { background: var(--accent-soft); color: var(--accent); box-shadow: 0 0 12px rgba(125,211,252,0.4); }
        `}</style>
      </div>
    </MotionConfig>
  )
}

export default Layout
