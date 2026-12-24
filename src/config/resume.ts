/**
 * Central resume asset configuration.
 * Source of truth (local, not served publicly): local-assets/resume/BINGI_KEERTHANA_RESUME.pdf
 * Local preview copy is synced to /public/resume/ by scripts/build-public-content.mjs in local mode.
 * Public builds MUST NOT include the actual resume PDF until explicit public exposure approval is given.
 */
export const resumeConfig = {
  fileName: 'BINGI_KEERTHANA_RESUME.pdf',
  path: '/resume/BINGI_KEERTHANA_RESUME.pdf',
  approvedForPublicExposure: false,
  downloadLabel: 'Download Resume',
  viewLabel: 'View Resume',
} as const

export type ResumeConfig = typeof resumeConfig
