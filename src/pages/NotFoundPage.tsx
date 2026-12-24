import { Link } from 'react-router-dom'
import { usePageMeta } from '../hooks/usePageMeta'

export function NotFoundPage() {
  usePageMeta({ title: 'Page not found', description: 'The requested page could not be found.' })
  return (
    <section className="section" style={{ paddingTop: 72 }}>
      <div className="container" style={{ maxWidth: 760 }}>
        <div className="eyebrow">404</div>
        <h1 className="section-title">Page not found</h1>
        <p className="section-lead">The page you’re looking for doesn’t exist or may have moved.</p>
        <div style={{ marginTop: 28, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <Link to="/" className="btn-primary">Go home</Link>
          <Link to="/projects" className="btn-secondary">View projects</Link>
          <Link to="/contact" className="btn-secondary">Contact</Link>
        </div>
      </div>
    </section>
  )
}
