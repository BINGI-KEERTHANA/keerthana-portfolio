import { Link } from 'react-router-dom'
import { content } from '../content/data'
import { usePageMeta } from '../hooks/usePageMeta'

export function AboutPage() {
  usePageMeta({ title: 'About', description: 'About Keerthana Bingi — software developer focused on practical engineering, clear communication, and secure intelligent systems.' })
  const about = content.site.about
  return (
    <section className="section" style={{ paddingTop: 56 }}>
      <div className="container">
        <div className="eyebrow">About</div>
        <h1 className="section-title">Practical engineering. Clear communication.</h1>

        {/* Professional Summary */}
        <div
          style={{
            maxWidth: 720,
            margin: '0 0 32px',
          }}
        >
          <p
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(1.125rem, 2vw, 1.25rem)',
              lineHeight: 1.8,
              color: 'var(--text)',
              margin: '0 0 24px',
            }}
          >
            {about.long[0]}
          </p>
          <p
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(1.125rem, 2vw, 1.25rem)',
              lineHeight: 1.8,
              color: 'var(--muted)',
              margin: '0 0 20px',
            }}
          >
            {about.long[1]}
          </p>
          <p
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(1.125rem, 2vw, 1.25rem)',
              lineHeight: 1.8,
              color: 'var(--muted)',
            }}
          >
            {about.long[2]}
          </p>
        </div>

        {/* Certifications Section - exactly 3 cards */}
        <div style={{ maxWidth: 960, margin: '0 0 32px' }}>
          <div className="eyebrow">Certifications</div>
          <h2 className="section-title" style={{ fontSize: 'clamp(1.8rem,3vw,2.8rem)' }}>
            Professional Certifications
          </h2>
          <div
            className="cert-grid"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, minmax(0,1fr))',
              gap: 18,
              marginTop: 20,
            }}
          >
            {/* Certificate 1: Microsoft Azure AI Fundamentals */}
            <div
              className="card"
              style={{
                padding: 24,
                background: 'var(--card)',
                borderRadius: 16,
                border: '1px solid var(--line)',
                display: 'flex',
                flexDirection: 'column',
                height: '100%',
              }}
            >
              <div
                style={{
                  width: 72,
                  height: 56,
                  borderRadius: 14,
                  background: '#ffffff',
                  border: '1px solid rgba(148,163,184,.25)',
                  marginBottom: 16,
                  display: 'grid',
                  placeItems: 'center',
                  padding: 8,
                  boxShadow: '0 6px 18px rgba(0,0,0,.08)',
                }}
              >
                <img
                  src="/icons/certs/microsoft.svg"
                  alt="Microsoft logo"
                  width={40}
                  height={40}
                  loading="lazy"
                  style={{ display: 'block', width: 40, height: 40, objectFit: 'contain' }}
                />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 18, marginBottom: 6, lineHeight: 1.35 }}>
                  Microsoft Certified: Azure AI Fundamentals
                </div>
                <div style={{ color: 'var(--muted)', fontSize: 13, marginBottom: 4 }}>AI-900</div>
                <div style={{ color: 'var(--dim)', fontSize: 13, marginBottom: 4 }}>Microsoft</div>
                <div style={{ color: 'var(--dim)', fontSize: 12 }}>July 29, 2025</div>
              </div>
              <div style={{ marginTop: 16, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                <a
                  href="/certificates/BINGI_KEERTHANA_MICROSOFT_AI900.pdf"
                  target="_blank"
                  rel="noreferrer noopener"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '8px 14px',
                    borderRadius: 999,
                    border: '1px solid var(--accent)',
                    background: 'var(--accent-soft)',
                    color: 'var(--accent)',
                    fontSize: 12,
                    fontWeight: 600,
                    textDecoration: 'none',
                  }}
                >
                  View Certificate ↗
                </a>
                <a
                  href="https://verify.certiport.com"
                  target="_blank"
                  rel="noreferrer noopener"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '8px 14px',
                    borderRadius: 999,
                    border: '1px solid var(--line)',
                    background: 'rgba(148,163,184,.04)',
                    color: 'var(--muted)',
                    fontSize: 12,
                    fontWeight: 500,
                    textDecoration: 'none',
                  }}
                >
                  Verification Portal ↗
                </a>
              </div>
            </div>

            {/* Certificate 2: NPTEL Data Base Management System */}
            <div
              className="card"
              style={{
                padding: 24,
                background: 'var(--card)',
                borderRadius: 16,
                border: '1px solid var(--line)',
                display: 'flex',
                flexDirection: 'column',
                height: '100%',
              }}
            >
              <div
                style={{
                  width: 140,
                  height: 56,
                  borderRadius: 14,
                  background: '#ffffff',
                  border: '1px solid rgba(148,163,184,.25)',
                  marginBottom: 16,
                  display: 'grid',
                  placeItems: 'center',
                  padding: '8px 10px',
                  boxShadow: '0 6px 18px rgba(0,0,0,.08)',
                }}
              >
                <img
                  src="/icons/certs/nptel.png"
                  alt="NPTEL logo"
                  width={120}
                  height={32}
                  loading="lazy"
                  style={{ display: 'block', maxWidth: '100%', maxHeight: '100%', width: 'auto', height: 'auto', objectFit: 'contain' }}
                />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 18, marginBottom: 6, lineHeight: 1.35 }}>
                  Data Base Management System
                </div>
                <div style={{ color: 'var(--muted)', fontSize: 13, marginBottom: 4 }}>NPTEL — IIT Kharagpur</div>
                <div style={{ color: 'var(--dim)', fontSize: 13, marginBottom: 4 }}>January–March 2024</div>
                <div style={{ color: 'var(--dim)', fontSize: 12 }}>8 weeks</div>
              </div>
              <div style={{ marginTop: 16, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                <a
                  href="/certificates/BINGI_KEERTHANA_NPTEL_DBMS.pdf"
                  target="_blank"
                  rel="noreferrer noopener"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '8px 14px',
                    borderRadius: 999,
                    border: '1px solid var(--accent)',
                    background: 'var(--accent-soft)',
                    color: 'var(--accent)',
                    fontSize: 12,
                    fontWeight: 600,
                    textDecoration: 'none',
                  }}
                >
                  View Certificate ↗
                </a>
              </div>
            </div>

            {/* Certificate 3: Infosys Springboard Machine Learning Internship */}
            <div
              className="card"
              style={{
                padding: 24,
                background: 'var(--card)',
                borderRadius: 16,
                border: '1px solid var(--line)',
                display: 'flex',
                flexDirection: 'column',
                height: '100%',
              }}
            >
              <div
                style={{
                  width: 120,
                  height: 56,
                  borderRadius: 14,
                  background: '#ffffff',
                  border: '1px solid rgba(148,163,184,.25)',
                  marginBottom: 16,
                  display: 'grid',
                  placeItems: 'center',
                  padding: '8px 10px',
                  boxShadow: '0 6px 18px rgba(0,0,0,.08)',
                }}
              >
                <img
                  src="/icons/orgs/infosys.svg"
                  alt="Infosys logo"
                  width={100}
                  height={32}
                  loading="lazy"
                  style={{ display: 'block', maxWidth: '100%', maxHeight: '100%', width: 'auto', height: 'auto', objectFit: 'contain' }}
                />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 18, marginBottom: 6, lineHeight: 1.35 }}>
                  Machine Learning Internship
                </div>
                <div style={{ color: 'var(--muted)', fontSize: 13, marginBottom: 4 }}>Infosys Springboard</div>
                <div style={{ color: 'var(--dim)', fontSize: 13, marginBottom: 4 }}>Internship 6.0 (B11)</div>
                <div style={{ color: 'var(--dim)', fontSize: 12, marginBottom: 2 }}>December 22, 2025 – February 25, 2026</div>
                <div style={{ color: 'var(--dim)', fontSize: 12 }}>Issue date: April 7, 2026</div>
              </div>
              <div style={{ marginTop: 16, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                <a
                  href="/certificates/BINGI_KEERTHANA_INFOSYS_ML.pdf"
                  target="_blank"
                  rel="noreferrer noopener"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '8px 14px',
                    borderRadius: 999,
                    border: '1px solid var(--accent)',
                    background: 'var(--accent-soft)',
                    color: 'var(--accent)',
                    fontSize: 12,
                    fontWeight: 600,
                    textDecoration: 'none',
                  }}
                >
                  View Certificate ↗
                </a>
                <a
                  href="https://verify.onwingspan.com"
                  target="_blank"
                  rel="noreferrer noopener"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '8px 14px',
                    borderRadius: 999,
                    border: '1px solid var(--line)',
                    background: 'rgba(148,163,184,.04)',
                    color: 'var(--muted)',
                    fontSize: 12,
                    fontWeight: 500,
                    textDecoration: 'none',
                  }}
                >
                  Verification Portal ↗
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Professional Milestones Section */}
        <div style={{ maxWidth: 960, margin: '0 0 32px' }}>
          <div className="eyebrow">Professional Milestones</div>
          <h2 className="section-title" style={{ fontSize: 'clamp(1.8rem,3vw,2.8rem)' }}>
            Professional Milestones
          </h2>
          <div
            className="milestones-grid"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, minmax(0,1fr))',
              gap: 24,
              marginTop: 24,
            }}
          >
            {/* Milestone 1: ExoHabitAI-Vision Public Source Release */}
            <div
              className="card"
              style={{
                padding: 24,
                background: 'var(--card)',
                borderRadius: 16,
                border: '1px solid var(--line)',
                display: 'flex',
                flexDirection: 'column',
                height: '100%',
              }}
            >
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 18, marginBottom: 6, lineHeight: 1.35 }}>
                  ExoHabitAI-Vision Public Source Release
                </div>
                <div style={{ color: 'var(--dim)', fontSize: 13, marginBottom: 8 }}>December 22, 2026</div>
                <p style={{ color: 'var(--muted)', fontSize: 13, lineHeight: 1.7, margin: 0 }}>
                  Public source release for the ExoHabitAI-Vision project.
                </p>
              </div>
              <div style={{ marginTop: 16 }}>
                <Link
                  to="/projects/exohabitai"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '8px 14px',
                    borderRadius: 999,
                    border: '1px solid var(--accent)',
                    background: 'var(--accent-soft)',
                    color: 'var(--accent)',
                    fontSize: 12,
                    fontWeight: 600,
                    textDecoration: 'none',
                  }}
                >
                  View Project →
                </Link>
              </div>
            </div>

            {/* Milestone 2: DevDays Hyderabad Poster Contribution */}
            <div
              className="card"
              style={{
                padding: 24,
                background: 'var(--card)',
                borderRadius: 16,
                border: '1px solid var(--line)',
                display: 'flex',
                flexDirection: 'column',
                height: '100%',
              }}
            >
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 18, marginBottom: 6, lineHeight: 1.35 }}>
                  DevDays Hyderabad Poster Contribution
                </div>
                <div style={{ color: 'var(--dim)', fontSize: 13, marginBottom: 8 }}>December 2026</div>
                <p style={{ color: 'var(--muted)', fontSize: 13, lineHeight: 1.7, margin: 0 }}>
                  Design contribution for the DevDays Hyderabad poster.
                </p>
              </div>
              <div style={{ marginTop: 16 }}>
                <a
                  href="https://code.swecha.org/PublicDesign/graphics/-/merge_requests/49"
                  target="_blank"
                  rel="noreferrer noopener"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '8px 14px',
                    borderRadius: 999,
                    border: '1px solid var(--line)',
                    background: 'rgba(148,163,184,.04)',
                    color: 'var(--muted)',
                    fontSize: 12,
                    fontWeight: 500,
                    textDecoration: 'none',
                  }}
                >
                  View Contribution ↗
                </a>
              </div>
            </div>

            {/* Milestone 3: OpenTV Hub v1.0.0 Public Release */}
            <div
              className="card"
              style={{
                padding: 24,
                background: 'var(--card)',
                borderRadius: 16,
                border: '1px solid var(--line)',
                display: 'flex',
                flexDirection: 'column',
                height: '100%',
              }}
            >
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 18, marginBottom: 6, lineHeight: 1.35 }}>
                  OpenTV Hub v1.0.0 Public Release
                </div>
                <div style={{ color: 'var(--dim)', fontSize: 13, marginBottom: 8 }}>November 18, 2026</div>
                <p style={{ color: 'var(--muted)', fontSize: 13, lineHeight: 1.7, margin: 0 }}>
                  Public v1.0.0 release for OpenTV Hub.
                </p>
              </div>
              <div style={{ marginTop: 16 }}>
                <a
                  href="https://code.swecha.org/BINGI-KEERTHANA/opentv-hub/-/releases/v1.0.0"
                  target="_blank"
                  rel="noreferrer noopener"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '8px 14px',
                    borderRadius: 999,
                    border: '1px solid var(--line)',
                    background: 'rgba(148,163,184,.04)',
                    color: 'var(--muted)',
                    fontSize: 12,
                    fontWeight: 500,
                    textDecoration: 'none',
                  }}
                >
                  View Release ↗
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
