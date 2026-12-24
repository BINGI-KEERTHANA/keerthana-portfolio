import { Download, ExternalLink, FileText } from 'lucide-react'
import { resumeConfig } from '../config/resume'
import { usePageMeta } from '../hooks/usePageMeta'

export function ResumePage() {
  usePageMeta({ title: 'Resume', description: 'Resume of Keerthana Bingi — Software Developer.' })
  return (
    <section className="section" style={{ paddingTop: 56 }}>
      <div className="container" style={{ maxWidth: 900 }}>
        <div className="eyebrow">Resume</div>
        <h1 className="section-title">Resume</h1>
        <p className="section-lead">View or download my resume.</p>

        <div className="card" style={{ padding: 28, marginTop: 28 }}>
          <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start', flexWrap: 'wrap' }}>
            <div
              style={{
                width: 52,
                height: 52,
                borderRadius: 14,
                display: 'grid',
                placeItems: 'center',
                background: 'rgba(125,211,252,0.1)',
                border: '1px solid rgba(125,211,252,0.2)',
                color: 'var(--accent)',
                flex: '0 0 auto',
              }}
            >
              <FileText size={24} />
            </div>
            <div style={{ flex: 1, minWidth: 240 }}>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 28, margin: '0 0 10px' }}>
                Bingi Keerthana
              </h2>
              <p style={{ color: 'var(--muted)', lineHeight: 1.8, margin: '0 0 14px' }}>
                {resumeConfig.fileName}
              </p>
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                <a className="btn-primary" href={resumeConfig.path} target="_blank" rel="noreferrer noopener">
                  <ExternalLink size={16} /> {resumeConfig.viewLabel}
                </a>
                <a className="btn-secondary" href={resumeConfig.path} download={resumeConfig.fileName}>
                  <Download size={16} /> {resumeConfig.downloadLabel}
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
