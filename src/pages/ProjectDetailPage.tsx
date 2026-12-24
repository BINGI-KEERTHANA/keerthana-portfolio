import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ExternalLink, Github, Gitlab } from 'lucide-react'
import { experiences, getProjectBySlug, getSkillsForProject, projects } from '../content/data'
import { TechnologyIcon } from '../components/ui/TechnologyIcon'
import { primaryExternalDemo, projectLogo } from '../utils/projectPresentation'
import { usePageMeta } from '../hooks/usePageMeta'

export function ProjectDetailPage() {
  const { slug } = useParams()
  const project = slug ? getProjectBySlug(slug) : undefined
  usePageMeta({
    title: project ? (project.cardTitle || project.name) : 'Project not found',
    description: project
      ? (project.cardDescription || project.summary || `Details about ${project.cardTitle || project.name} by Keerthana Bingi.`)
      : 'The requested project could not be found.',
  })
  if (!project) {
    return <section className="section"><div className="container"><h1 className="section-title">Project not found</h1><Link to="/projects" className="btn-secondary">Back to projects</Link></div></section>
  }
  const cs = project.caseStudy
  const skills = getSkillsForProject(project.id)
  const related = projects.filter((p) => p.id !== project.id && p.skillIds.some((s) => project.skillIds.includes(s))).slice(0, 3)
  const demo = primaryExternalDemo(project)
  const relatedExperiences = experiences.filter((e) => (e.relatedProjectIds || []).includes(project.id))

  return (
    <section className="section" style={{ paddingTop: 56 }}>
      <div className="container">
        <Link to="/projects" style={{ color: 'var(--dim)', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 8, marginBottom: 24 }}><ArrowLeft size={16} /> Back to projects</Link>
        <div style={{ display: 'flex', gap: 22, alignItems: 'flex-start', flexWrap: 'wrap', marginBottom: 10 }}>
          <img
            src={projectLogo(project.id)}
            alt={`${project.cardTitle || project.name} logo`}
            width={88}
            height={88}
            style={{ width: 88, height: 88, borderRadius: 24, border: '1px solid rgba(148,163,184,0.18)', boxShadow: '0 16px 36px rgba(0,0,0,0.22)', flex: '0 0 auto' }}
          />
          <div style={{ minWidth: 0, flex: '1 1 320px' }}>
            <div className="eyebrow">{project.ownership?.type === 'team' ? 'Team Project' : 'Project'}</div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2.4rem,5vw,4.4rem)', lineHeight: 1.02, letterSpacing: '-.04em', margin: '0 0 16px' }}>{project.cardTitle || project.name}</h1>
          </div>
        </div>
        <p style={{ color: 'var(--muted)', fontSize: 18, lineHeight: 1.85, maxWidth: 860, margin: '0 0 24px' }}>{cs?.overview || project.summary}</p>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 30 }}>
          {project.repositories?.map((r) => {
            const isGitlab = r.url.includes('gitlab') || r.url.includes('swecha')
            const repoName = r.url.replace(/\/$/, '').split('/').pop() || (isGitlab ? 'GitLab' : 'GitHub')
            return (
              <a key={r.url} href={r.url} target="_blank" rel="noreferrer noopener" className="btn-secondary">
                {isGitlab ? <Gitlab size={16} /> : <Github size={16} />} {repoName}
              </a>
            )
          })}
          {demo && (
            <a href={demo.url} target="_blank" rel="noreferrer noopener" className="btn-secondary"><ExternalLink size={16} /> {demo.label}</a>
          )}
        </div>

        <div className="detail-grid" style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1.5fr) minmax(0,.8fr)', gap: 28 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <div className="card" style={{ padding: 28 }}>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 28, margin: '0 0 14px' }}>Problem</h2>
              <p style={{ color: 'var(--muted)', lineHeight: 1.85, margin: 0 }}>{cs?.problem || project.problem}</p>
            </div>
            <div className="card" style={{ padding: 28 }}>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 28, margin: '0 0 14px' }}>Solution</h2>
              <p style={{ color: 'var(--muted)', lineHeight: 1.85, margin: 0 }}>{cs?.solution || project.solution}</p>
            </div>
            <div className="card" style={{ padding: 28 }}>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 28, margin: '0 0 14px' }}>Key features</h2>
              <ul style={{ margin: 0, paddingLeft: 20, color: 'var(--muted)', lineHeight: 1.9 }}>
                {(cs?.keyFeatures || []).map((f) => <li key={f}>{f}</li>)}
              </ul>
            </div>
            <div className="card" style={{ padding: 28 }}>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 28, margin: '0 0 14px' }}>Architecture</h2>
              <p style={{ color: 'var(--muted)', lineHeight: 1.85, margin: 0 }}>{cs?.architectureSummary || project.architecture}</p>
            </div>
            <div className="card" style={{ padding: 28 }}>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 28, margin: '0 0 14px' }}>My Role</h2>
              <p style={{ color: 'var(--muted)', lineHeight: 1.85, margin: '0 0 12px' }}>{cs?.myRole || project.myRole}</p>
              {cs?.teamRole && <p style={{ color: 'var(--muted)', lineHeight: 1.85, margin: 0 }}><strong style={{ color: 'var(--text)' }}>Team context:</strong> {cs.teamRole}</p>}
            </div>
            {cs?.challengesAndSolutions?.length ? (
              <div className="card" style={{ padding: 28 }}>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 28, margin: '0 0 14px' }}>Challenges & solutions</h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {cs.challengesAndSolutions.map((x) => (
                    <div key={x.challenge} style={{ padding: 16, border: '1px solid var(--line)', borderRadius: 14, background: 'rgba(148,163,184,.03)' }}>
                      <div style={{ color: 'var(--text)', fontWeight: 600, marginBottom: 6 }}>{x.challenge}</div>
                      <div style={{ color: 'var(--muted)', lineHeight: 1.75 }}>{x.solution}</div>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          <aside style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div className="card" style={{ padding: 24 }}>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--accent)', letterSpacing: '.14em', marginBottom: 14 }}>PROJECT INFO</div>
              <div style={{ color: 'var(--dim)', fontSize: 13, marginBottom: 6 }}>Status</div>
              <div style={{ color: 'var(--text)', marginBottom: 16, lineHeight: 1.7 }}>{project.status.label}</div>
              <div style={{ color: 'var(--dim)', fontSize: 13, marginBottom: 6 }}>Role</div>
              <div style={{ color: 'var(--text)', marginBottom: 16, lineHeight: 1.7 }}>{project.ownership?.type === 'team' ? 'Team project' : 'Personal project'}</div>
              <div style={{ color: 'var(--dim)', fontSize: 13, marginBottom: 10 }}>Tech stack</div>
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
                {skills.map((s) => (
                  <Link key={s.id} to={`/skills?skill=${s.id}`} style={{ textDecoration: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, padding: '10px 12px', borderRadius: 12, background: 'rgba(148,163,184,.04)', border: '1px solid var(--line)', transition: 'transform .18s ease, border-color .18s ease', minWidth: 70 }}>
                    <TechnologyIcon skillId={s.id} size={32} label={s.name} />
                    <span style={{ color: 'var(--text)', fontSize: 11, fontWeight: 500, textAlign: 'center', whiteSpace: 'nowrap' }}>{s.name}</span>
                  </Link>
                ))}
              </div>
            </div>
            {cs?.highlights?.length ? (
              <div className="card" style={{ padding: 24 }}>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--accent)', letterSpacing: '.14em', marginBottom: 14 }}>HIGHLIGHTS</div>
                <ul style={{ margin: 0, paddingLeft: 18, color: 'var(--muted)', lineHeight: 1.8, fontSize: 14 }}>
                  {cs.highlights.map((e) => <li key={e}>{e}</li>)}
                </ul>
              </div>
            ) : null}
            {cs?.limitations?.length ? (
              <div className="card" style={{ padding: 24 }}>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--accent)', letterSpacing: '.14em', marginBottom: 14 }}>NOTES</div>
                <ul style={{ margin: 0, paddingLeft: 18, color: 'var(--muted)', lineHeight: 1.8, fontSize: 14 }}>
                  {cs.limitations.map((l) => <li key={l}>{l}</li>)}
                </ul>
              </div>
            ) : null}
            {relatedExperiences.length ? (
              <div className="card" style={{ padding: 24 }}>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--accent)', letterSpacing: '.14em', marginBottom: 14 }}>RELATED EXPERIENCE</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {relatedExperiences.map((e) => (
                    <Link key={e.id} to="/experience" style={{ color: 'var(--text)', textDecoration: 'none', display: 'flex', flexDirection: 'column', gap: 4 }}>
                      <span style={{ fontWeight: 600 }}>{e.role}</span>
                      <span style={{ color: 'var(--dim)', fontSize: 13 }}>{e.organization} · {e.period}</span>
                    </Link>
                  ))}
                </div>
              </div>
            ) : null}
            {related.length ? (
              <div className="card" style={{ padding: 24 }}>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--accent)', letterSpacing: '.14em', marginBottom: 14 }}>RELATED PROJECTS</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {related.map((r) => (
                    <Link key={r.id} to={`/projects/${r.slug}`} style={{ color: 'var(--text)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 12 }}>
                      <img src={projectLogo(r.id)} alt="" width={28} height={28} style={{ width: 28, height: 28, borderRadius: 8, border: '1px solid var(--line)' }} loading="lazy" />
                      <span>{r.cardTitle || r.name} →</span>
                    </Link>
                  ))}
                </div>
              </div>
            ) : null}
          </aside>
        </div>
      </div>
      <style>{`@media (max-width: 980px){ .detail-grid{grid-template-columns:1fr !important;} }`}</style>
    </section>
  )
}
