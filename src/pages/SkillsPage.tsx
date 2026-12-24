import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useOutletContext, useSearchParams } from 'react-router-dom'
import {
  Search,
  Grid,
  Box,
  RotateCcw,
  Pause,
  Play,
} from 'lucide-react'
import { motion } from 'motion/react'
import {
  skills,
  getProjectsForSkill,
  getContributionsForSkill,
  getSkillById,
} from '../content/data'
import type { Skill } from '../content/types'
import { TechnologyIcon } from '../components/ui/TechnologyIcon'
import { Conditional3DRenderer, ThreeDFallback } from '../components/ui/ThreeDErrorBoundary'
import { useShouldRender3D } from '../hooks/useWebGL'
import { useInView } from '../hooks/useInView'
import {
  SKILL_CATEGORIES,
  getCategoryById,
} from '../utils/skillCategories'
import { easings } from '../utils/motion'
import { usePageMeta } from '../hooks/usePageMeta'

const SkillsUniverseCanvas = lazy(() =>
  import('../components/3d/SkillsUniverse').then((m) => ({
    default: m.SkillsUniverseCanvas,
  })),
)

type ViewMode = 'grid' | '3d'

function isSkill(value: Skill | undefined): value is Skill {
  return Boolean(value)
}

export function SkillsPage() {
  usePageMeta({ title: 'Skills', description: 'Technical skills and technology map for Keerthana Bingi.' })
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const outlet = useOutletContext<{ recruiterMode?: boolean } | undefined>()
  const recruiterMode = outlet?.recruiterMode ?? false

  const [q, setQ] = useState('')
  const [category, setCategory] = useState<string>('all')
  const [viewMode, setViewMode] = useState<ViewMode>('grid')
  const [paused, setPaused] = useState(false)
  const [resetSignal, setResetSignal] = useState(0)
  const [canvasRef, canvasInView] = useInView<HTMLDivElement>('140px')
  const toolbarRef = useRef<HTMLDivElement>(null)
  const chipsRef = useRef<HTMLDivElement>(null)

  const { shouldRender, reason } = useShouldRender3D()
  const canRender3D = shouldRender && !recruiterMode

  const paramSkillId = params.get('skill')
  const paramSkill = paramSkillId ? skills.find((s) => s.id === paramSkillId) : undefined
  const selected = paramSkill || getSkillById('python') || skills[0]
  const selectedIdFor3D = paramSkill ? paramSkill.id : null

  const selectSkill = useCallback(
    (id: string | null) => {
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          if (id) next.set('skill', id)
          else next.delete('skill')
          return next
        },
        { replace: true },
      )
    },
    [setParams],
  )

  const filteredGroups = useMemo(() => {
    const ql = q.toLowerCase().trim()
    return SKILL_CATEGORIES.filter((cat) => category === 'all' || cat.id === category)
      .map((cat) => {
        const items = cat.skillIds
          .map((id) => getSkillById(id))
          .filter(isSkill)
          .filter((s) => {
            if (!ql) return true
            return `${s.name} ${s.description || s.summary || ''}`.toLowerCase().includes(ql)
          })
        return { ...cat, items }
      })
      .filter((group) => group.items.length > 0)
  }, [q, category])

  const selectableSkills = useMemo(() => {
    const ql = q.toLowerCase().trim()
    const categorySkillIds =
      category === 'all' ? null : new Set(getCategoryById(category)?.skillIds || [])
    return skills.filter((s) => {
      if (categorySkillIds && !categorySkillIds.has(s.id)) return false
      if (!ql) return true
      return `${s.name} ${s.description || s.summary || ''}`.toLowerCase().includes(ql)
    })
  }, [q, category])

  const relatedProjects = getProjectsForSkill(selected.id)
  const relatedContributions = getContributionsForSkill(selected.id).slice(0, 5)

  const handleViewModeChange = useCallback((mode: ViewMode) => {
    if (mode === '3d' && !canRender3D) return
    setViewMode(mode)
  }, [canRender3D])

  useEffect(() => {
    if (viewMode !== '3d' || !canRender3D) return
    const prefersReduced =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ;(chipsRef.current || toolbarRef.current)?.scrollIntoView({
      behavior: prefersReduced ? 'auto' : 'smooth',
      block: 'start',
    })
  }, [viewMode, canRender3D])

  const showUnavailableNotice =
    !canRender3D && reason !== 'Checking 3D support' && viewMode === 'grid'

  const unavailableMessage = recruiterMode
    ? '3D effects are paused in recruiter mode. The standard grid view is shown instead.'
    : reason === 'Reduced motion preferred'
      ? 'The 3D view respects your reduced-motion setting. The standard grid view is shown instead.'
      : 'The 3D view is not available in this browser. The standard grid view remains fully usable.'

  return (
    <section className="section" style={{ paddingTop: 56 }}>
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: easings.entrance }}
        >
          <div className="eyebrow">Skills &amp; Technologies</div>
          <h1 className="section-title" style={{ fontSize: 'clamp(2rem, 3.6vw, 3rem)' }}>
            Technical Skills
          </h1>
          <p className="section-lead">
            Technologies I use across projects and open-source work. Select a skill to see where it appears.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: easings.entrance, delay: 0.08 }}
          style={{ margin: '26px 0 18px', display: 'flex', flexDirection: 'column', gap: 14 }}
        >
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
            <label
              className="chip"
              style={{ padding: '10px 14px', flex: '1 1 240px', maxWidth: 420, borderRadius: 12 }}
            >
              <Search size={14} aria-hidden="true" />
              <input
                aria-label="Search skills"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search a technology..."
                style={{
                  background: 'transparent',
                  border: 'none',
                  outline: 'none',
                  color: 'var(--text)',
                  marginLeft: 8,
                  width: '100%',
                  fontSize: 14,
                }}
              />
            </label>

            <div
              className="skills-view-toggle"
              role="group"
              aria-label="Skills view mode"
              style={{
                display: 'flex',
                gap: 6,
                background: 'rgba(148,163,184,0.08)',
                padding: 4,
                borderRadius: 12,
                border: '1px solid var(--line)',
              }}
            >
              <button
                type="button"
                onClick={() => handleViewModeChange('grid')}
                aria-pressed={viewMode === 'grid'}
                style={{
                  padding: '8px 15px',
                  borderRadius: 9,
                  border: 'none',
                  background: viewMode === 'grid' ? 'var(--accent-soft)' : 'transparent',
                  color: viewMode === 'grid' ? 'var(--accent)' : 'var(--muted)',
                  fontSize: 13,
                  fontWeight: 500,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  transition: 'all 0.2s ease',
                }}
              >
                <Grid size={14} aria-hidden="true" /> Grid
              </button>
              <button
                type="button"
                onClick={() => handleViewModeChange('3d')}
                aria-pressed={viewMode === '3d'}
                disabled={!canRender3D}
                title={canRender3D ? 'Explore skills as a 3D universe' : unavailableMessage}
                style={{
                  padding: '8px 15px',
                  borderRadius: 9,
                  border: 'none',
                  background: viewMode === '3d' ? 'var(--accent-soft)' : 'transparent',
                  color:
                    viewMode === '3d'
                      ? 'var(--accent)'
                      : canRender3D
                        ? 'var(--muted)'
                        : 'var(--dim)',
                  fontSize: 13,
                  fontWeight: 500,
                  cursor: canRender3D ? 'pointer' : 'not-allowed',
                  opacity: canRender3D ? 1 : 0.55,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  transition: 'all 0.2s ease',
                }}
              >
                <Box size={14} aria-hidden="true" /> 3D Universe
              </button>
            </div>
          </div>

          <div
            ref={chipsRef}
            role="group"
            aria-label="Filter skills by category"
            style={{
              display: 'flex',
              gap: 8,
              flexWrap: 'wrap',
              alignItems: 'center',
              scrollMarginTop: 96,
            }}
          >
            <button
              type="button"
              className={`chip ${category === 'all' ? 'active' : ''}`}
              aria-pressed={category === 'all'}
              onClick={() => setCategory('all')}
              style={{ cursor: 'pointer' }}
            >
              All
            </button>
            {SKILL_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                className={`chip ${category === cat.id ? 'active' : ''}`}
                aria-pressed={category === cat.id}
                onClick={() => setCategory(cat.id)}
                style={{ cursor: 'pointer' }}
              >
                <span
                  aria-hidden="true"
                  style={{
                    width: 7,
                    height: 7,
                    borderRadius: '50%',
                    background: cat.color,
                    display: 'inline-block',
                  }}
                />
                {cat.shortLabel}
              </button>
            ))}
          </div>

          {showUnavailableNotice && (
            <div
              role="status"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '10px 14px',
                borderRadius: 12,
                border: '1px solid var(--line)',
                background: 'rgba(148,163,184,0.05)',
                color: 'var(--dim)',
                fontSize: 13,
                lineHeight: 1.55,
              }}
            >
              <span
                aria-hidden="true"
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  background: 'var(--accent)',
                  flex: '0 0 8px',
                }}
              />
              {unavailableMessage}
            </div>
          )}
        </motion.div>

        {/* Grid View */}
        <div style={{ display: viewMode === 'grid' ? 'block' : 'none' }}>
          <div
            className="skills-layout"
            style={{
              display: 'grid',
              gridTemplateColumns: 'minmax(0,1.45fr) minmax(0,.85fr)',
              gap: 24,
              alignItems: 'start',
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              {filteredGroups.length === 0 && (
                <div className="card" style={{ padding: 28, color: 'var(--muted)' }}>
                  No technologies match this search. Try another term or category.
                </div>
              )}
              {filteredGroups.map((group) => {
                const Icon = group.icon
                return (
                  <motion.div
                    key={group.id}
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, ease: easings.entrance, delay: 0.05 }}
                    className="card"
                    style={{ padding: 22 }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
                      <Icon size={18} color="var(--accent)" aria-hidden="true" />
                      <h2 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: 22 }}>
                        {group.label}
                      </h2>
                    </div>
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
                        gap: 14,
                      }}
                    >
                      {group.items.map((s) => {
                        const active = s.id === selected.id
                        return (
                          <motion.button
                            key={`${group.id}-${s.id}`}
                            type="button"
                            onClick={() => selectSkill(s.id)}
                            aria-pressed={active}
                            aria-label={`${s.name}${active ? ', selected' : ''}`}
                            style={{
                              padding: '18px 14px',
                              borderRadius: 16,
                              border: active
                                ? '1px solid rgba(125,211,252,.55)'
                                : '1px solid var(--line)',
                              background: active ? 'var(--accent-soft)' : 'rgba(148,163,184,.04)',
                              textAlign: 'left',
                              transition:
                                'transform .18s ease, border-color .18s ease, box-shadow .18s ease, background .18s ease',
                              minHeight: 110,
                              cursor: 'pointer',
                              display: 'flex',
                              flexDirection: 'column',
                              alignItems: 'flex-start',
                              gap: 10,
                            }}
                            whileHover={{
                              y: -4,
                              boxShadow: '0 12px 32px rgba(125,211,252,0.12)',
                              scale: 1.02,
                              transition: { duration: 0.2 },
                            }}
                            whileTap={{ scale: 0.98 }}
                          >
                            <div
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                width: '100%',
                              }}
                            >
                              <TechnologyIcon
                                skillId={s.id}
                                size={44}
                                selected={active}
                                label={s.name}
                              />
                            </div>
                            <div
                              style={{
                                color: 'var(--text)',
                                fontSize: 14,
                                fontWeight: 500,
                                lineHeight: 1.35,
                                textAlign: 'center',
                                width: '100%',
                              }}
                            >
                              {s.name}
                            </div>
                          </motion.button>
                        )
                      })}
                    </div>
                  </motion.div>
                )
              })}
            </div>

            <motion.aside
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, ease: easings.entrance, delay: 0.12 }}
              className="card"
              aria-label={`${selected.name} details`}
              style={{ padding: 28, position: 'sticky', top: 100 }}
            >
              <div
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: 11,
                  color: 'var(--accent)',
                  letterSpacing: '.14em',
                  marginBottom: 12,
                }}
              >
                SELECTED TECHNOLOGY
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 16 }}>
                <TechnologyIcon skillId={selected.id} size={56} label={selected.name} />
                <h2
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: 30,
                    margin: 0,
                    lineHeight: 1.1,
                  }}
                >
                  {selected.name}
                </h2>
              </div>
              <p style={{ color: 'var(--muted)', lineHeight: 1.8, margin: '0 0 22px' }}>
                {selected.description || selected.summary || 'Used across projects and open-source contributions.'}
              </p>

              <div
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: 11,
                  color: 'var(--dim)',
                  letterSpacing: '.12em',
                  marginBottom: 10,
                }}
              >
                RELATED PROJECTS
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 22 }}>
                {relatedProjects.length ? (
                  relatedProjects.map((p) => (
                    <Link
                      key={p.id}
                      to={`/projects/${p.slug}`}
                      style={{
                        color: 'var(--text)',
                        textDecoration: 'none',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        padding: '8px 0',
                      }}
                    >
                      <TechnologyIcon skillId={p.skillIds[0] || 'python'} size={20} />
                      <span>{p.cardTitle || p.name} &rarr;</span>
                    </Link>
                  ))
                ) : (
                  <div style={{ color: 'var(--dim)' }}>No projects linked to this skill yet.</div>
                )}
              </div>

              <div
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: 11,
                  color: 'var(--dim)',
                  letterSpacing: '.12em',
                  marginBottom: 10,
                }}
              >
                RELATED CONTRIBUTIONS
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {relatedContributions.length ? (
                  relatedContributions.map((c) => (
                    <div
                      key={c.id}
                      style={{
                        color: 'var(--muted)',
                        lineHeight: 1.7,
                        fontSize: 14,
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: 8,
                      }}
                    >
                      <span style={{ color: 'var(--accent)', marginTop: 2 }} aria-hidden="true">
                        &bull;
                      </span>
                      <span>{c.title}</span>
                    </div>
                  ))
                ) : (
                  <div style={{ color: 'var(--dim)' }}>No contributions linked to this skill yet.</div>
                )}
              </div>
            </motion.aside>
          </div>
        </div>

        {/* 3D Universe View */}
        {viewMode === '3d' && (
          <div ref={toolbarRef} className="skills-3d-view" style={{ scrollMarginTop: 120 }}>
            <div
              className="skills-3d-toolbar"
              style={{
                display: 'flex',
                gap: 10,
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 12,
              }}
            >
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                <label
                  className="chip"
                  style={{ padding: '8px 12px', borderRadius: 10, gap: 8 }}
                >
                  <span
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: 10.5,
                      letterSpacing: '.08em',
                      color: 'var(--dim)',
                      textTransform: 'uppercase',
                    }}
                  >
                    Focus
                  </span>
                  <select
                    aria-label="Focus a skill in the 3D universe"
                    value={selectedIdFor3D || ''}
                    onChange={(e) => selectSkill(e.target.value || null)}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: 'var(--text)',
                      fontSize: 13,
                      outline: 'none',
                      maxWidth: 190,
                    }}
                  >
                    <option value="" style={{ background: '#0a0c10', color: '#f8fafc' }}>
                      Select a technology...
                    </option>
                    {selectableSkills.map((s) => (
                      <option key={s.id} value={s.id} style={{ background: '#0a0c10', color: '#f8fafc' }}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </label>

                <button
                  type="button"
                  className="chip"
                  onClick={() => setPaused((v) => !v)}
                  aria-pressed={paused}
                  style={{ cursor: 'pointer' }}
                >
                  {paused ? <Play size={13} aria-hidden="true" /> : <Pause size={13} aria-hidden="true" />}
                  {paused ? 'Resume motion' : 'Pause motion'}
                </button>

                <button
                  type="button"
                  className="chip"
                  onClick={() => setResetSignal((v) => v + 1)}
                  style={{ cursor: 'pointer' }}
                >
                  <RotateCcw size={13} aria-hidden="true" /> Reset view
                </button>
              </div>

              <button
                type="button"
                className="chip"
                onClick={() => handleViewModeChange('grid')}
                style={{ cursor: 'pointer' }}
              >
                <Grid size={13} aria-hidden="true" /> Switch to grid
              </button>
            </div>

            <div
              ref={canvasRef}
              className="skills-3d-shell"
              style={{
                width: '100%',
                height: 'clamp(430px, 66vh, 700px)',
                borderRadius: 18,
                overflow: 'hidden',
                background: 'rgba(10,12,16,0.4)',
                border: '1px solid var(--line)',
                position: 'relative',
              }}
            >
              {canRender3D ? (
                <Conditional3DRenderer
                  shouldRender={canRender3D}
                  fallback={
                    <ThreeDFallback
                      message={unavailableMessage}
                      actionLabel="Switch to grid view"
                      onAction={() => handleViewModeChange('grid')}
                    />
                  }
                  errorBoundaryProps={{
                    resetOnError: true,
                    fallback: (
                      <ThreeDFallback
                        message="The 3D view could not be displayed. The standard grid view has everything you need."
                        actionLabel="Switch to grid view"
                        onAction={() => handleViewModeChange('grid')}
                      />
                    ),
                    onError: (err) => console.error('Skills Universe 3D error:', err),
                  }}
                >
                  <Suspense
                    fallback={
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          height: '100%',
                          color: 'var(--dim)',
                          fontFamily: 'var(--font-mono)',
                          fontSize: 12,
                          letterSpacing: '.12em',
                          textTransform: 'uppercase',
                        }}
                      >
                        Loading 3D universe...
                      </div>
                    }
                  >
                    <SkillsUniverseCanvas
                      style={{ width: '100%', height: '100%' }}
                      selectedSkillId={selectedIdFor3D}
                      onSelectSkill={selectSkill}
                      onSelectProject={(slug) => navigate(`/projects/${slug}`)}
                      onRequestGrid={() => handleViewModeChange('grid')}
                      searchQuery={q}
                      categoryFilter={category}
                      paused={paused}
                      resetSignal={resetSignal}
                      inView={canvasInView}
                    />
                  </Suspense>
                </Conditional3DRenderer>
              ) : (
                <ThreeDFallback
                  message={unavailableMessage}
                  actionLabel="Switch to grid view"
                  onAction={() => handleViewModeChange('grid')}
                />
              )}
            </div>
          </div>
        )}
      </div>
      <style>{`
        @media (max-width: 980px) {
          .skills-layout { grid-template-columns: 1fr !important; }
          .skills-layout aside { position: static !important; }
        }
        @media (max-width: 560px) {
          .skills-3d-toolbar { justify-content: flex-start !important; }
        }
      `}</style>
    </section>
  )
}

export default SkillsPage
