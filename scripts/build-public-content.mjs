import fs from 'node:fs'
import path from 'node:path'

const root = process.cwd()
const mode = process.env.PORTFOLIO_MODE || (process.env.NODE_ENV === 'production' ? 'public' : 'local')
const read = (p) => JSON.parse(fs.readFileSync(path.join(root, p), 'utf8'))
const write = (p, obj) => {
  fs.mkdirSync(path.dirname(path.join(root, p)), { recursive: true })
  fs.writeFileSync(path.join(root, p), JSON.stringify(obj, null, 2) + '\n')
}

const requiredSources = [
  'data/profile.json',
  'data/projects.json',
  'data/skills.json',
  'data/skill-project-mapping.json',
  'data/experience.json',
  'data/certifications.json',
  'content/site-copy.json',
  'content/project-copy.json',
  'content/experience-copy.json',
  'content/skills-presentation.json',
]
const hasSources = requiredSources.every((p) => fs.existsSync(path.join(root, p)))
const activeContentPath = 'src/generated/content.json'
const publicContentPath = 'src/generated/content.public.json'
const localContentPath = 'src/generated/content.local.json'

if (!hasSources) {
  const publicSafe = path.join(root, publicContentPath)
  if (fs.existsSync(publicSafe)) {
    const raw = fs.readFileSync(publicSafe, 'utf8')
    fs.mkdirSync(path.dirname(path.join(root, activeContentPath)), { recursive: true })
    fs.writeFileSync(path.join(root, activeContentPath), raw)
    console.log(`content: source data not present (${mode}); using tracked public-safe content.`)
  } else {
    console.log(`content: source data not present (${mode}); using existing generated content.`)
  }
} else {
const profile = read('data/profile.json')
const projects = read('data/projects.json')
const skills = read('data/skills.json')
const mapping = read('data/skill-project-mapping.json')
const experience = read('data/experience.json')
const certs = read('data/certifications.json')
const site = read('content/site-copy.json')
const projectCopy = read('content/project-copy.json')
const experienceCopy = read('content/experience-copy.json')
const skillsPresentation = read('content/skills-presentation.json')

// Privacy/public gating
const blockedPublicProjectIds = new Set(['lane-detection-system', 'ai-disease-outbreak'])
// Neutral visitor-facing status labels (raw Phase-1 audit labels never ship)
const PUBLIC_STATUS_LABELS = {
  'exohabitai': 'Public source available',
  'iot-guardian': 'Public source available',
  'nirva': 'Public source available',
  'opentv-hub': 'Public source and APK release available',
  'vaanix': 'Public source available',
  'corpus-insight-hub': 'Team project with public source repositories',
  'lane-detection-system': 'Public notebook source',
  'ai-disease-outbreak': 'Public shared repository',
}

const publishableProjects = projects.projects
  .filter((p) => mode === 'local' || !blockedPublicProjectIds.has(p.id))
  .map((p) => {
    const copy = projectCopy.items[p.id] || {}
    // Whitelist only visitor-facing fields; Phase-1 audit/selection/evidence
    // structures stay in data/ and never ship to the bundle.
    return {
      id: p.id,
      slug: p.slug,
      name: p.name,
      ...(mode === 'local' ? { tier: p.tier } : {}),
      cardTitle: copy.cardTitle || p.name,
      cardDescription: copy.cardDescription || p.summary,
      summary: cleanProjectText(p.summary),
      problem: cleanProjectText(p.problem),
      solution: cleanProjectText(p.solution),
      architecture: cleanProjectText(typeof p.architecture === 'string' ? p.architecture : ''),
      myRole: cleanProjectText(p.myRole),
      status: { label: PUBLIC_STATUS_LABELS[p.id] || 'Public source available' },
      ownership: { type: String(p.ownership?.type || '').includes('team') ? 'team' : 'personal' },
      repositories: (p.repositories || []).map(({ note, ...rest }) => rest),
      demos: p.demos || [],
      skillIds: p.skillIds || [],
      screenshots: p.screenshots || [],
      caseStudy: copy.caseStudy ? cleanCaseStudy(copy.caseStudy) : null,
      publicVisibility: blockedPublicProjectIds.has(p.id) ? 'local-only' : 'public',
    }
  })

const allowedProjectIds = new Set(publishableProjects.map((p) => p.id))
function scrub(obj)  {
  if (mode === 'local') return obj
  const text = JSON.stringify(obj)
  const cleaned = text.replace(/projects\/(lane-detection-system|ai-disease-outbreak)/g, 'projects/[redacted]')
  return JSON.parse(cleaned)
}
const cleanSkillText = (t) => String(t || '')
  .replace(/\s*[;,]\s*[^;,]*\bunverified\b[^;,]*/gi, '')
  .split('. ')
  .filter((sentence) => !/\bunverified\b/i.test(sentence))
  .join('. ')
  .replace(/evidence-backed/gi, 'project-based')
  .replace(/evidenced by/gi, 'used in')
  .replace(/evidenced through/gi, 'used in')
  .replace(/flagship/gi, 'featured')
  .replace(/\s+([.,;])/g, '$1')
  .replace(/\s{2,}/g, ' ')
  .trim()
const filteredSkills = skills.skills.map((s) => scrub({
  ...s,
  evidenceRefs: undefined,
  description: cleanSkillText(s.description),
  summary: cleanSkillText(s.summary),
  ...(mode === 'local' ? {} : { relatedProjectIds: (s.relatedProjectIds || []).filter((id) => allowedProjectIds.has(id)) }),
}))
const stripMappingEvidence = (m) => ({
  ...m,
  meta: { ...m.meta, notes: [], status: 'curated' },
  links: (m.links || []).map(({ evidence, ...rest }) => rest),
})
const filteredMapping = stripMappingEvidence(mode === 'local' ? mapping : scrub({
  ...mapping,
  links: (mapping.links || []).filter((l) => !(l.targetType === 'project' && !allowedProjectIds.has(l.targetId))),
  indexes: {
    ...mapping.indexes,
    byProject: (mapping.indexes?.byProject || []).filter((p) => allowedProjectIds.has(p.projectId)),
    bySkill: (mapping.indexes?.bySkill || []).map((s) => ({ ...s, projectIds: (s.projectIds || []).filter((id) => allowedProjectIds.has(id)) })),
  },
}))

function cleanLine(t) {
  return String(t || '')
  .replace(/\s*\(MR\s*!?\d+\)\s*/gi, ' ')
  .replace(/^MR\s*!?\d+\s*[-–:]\s*/i, '')
  .replace(/GitLab account created[^.]*\./gi, '')
  .replace(/First verified[^.]*\./gi, '')
  .replace(/Resume verification[^.]*\./gi, '')
  .replace(/\bMRs?\s*!?\d+[^.]*\./gi, '')
  .replace(/\s+/g, ' ')
  .trim()
}

// Defense-in-depth: never ship private filesystem paths or MR audit strings
function deepScrub(value)  {
  if (typeof value === 'string') {
    return value
      .replace(/\/home\/[^"\\s]+/g, '[private]')
      .replace(/\s*\(MR\s*!?\d+\)/g, '')
      .replace(/\bMRs?\s*!?\d+\b/g, '')
      .replace(/\s{2,}/g, ' ')
      .trim()
  }
  if (Array.isArray(value)) return value.map(deepScrub)
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, deepScrub(v)]))
  }
  return value
}

const experiencePresentation = (experienceCopy.experience || []).map((e) => {
  const base = (experience.experiences || []).find((x) => x.id === e.id) || {}
  return {
    id: e.id,
    role: e.title || base.role,
    organization: e.organization || base.organization,
    period: e.period,
    summary: cleanLine(e.summary),
    highlights: (e.highlights || []).map(cleanLine),
    technologies: e.technologies || [],
    ownershipNote: cleanLine(e.ownershipNote),
    relatedProjectIds: (base.relatedProjectIds || []).filter((id) => mode === 'local' || !blockedPublicProjectIds.has(id)),
    links: (base.links || []).map((l) => ({ label: cleanLine(l.label), url: l.url })),
  }
})

function cleanContributionText(t) {
  return cleanLine(String(t || '')
  .replace(/\s*\([^)]*(?:MR|merged|open|unmerged|recreated|verified|audit)[^)]*\)/gi, '')
  .replace(/teammate branch\/MR/gi, 'team collaboration')
  .replace(/teammate[- ](?:authored\s+)?MR/gi, 'team collaboration')
  .replace(/teammate MR/gi, 'team collaboration')
  .replace(/commit merged through team collaboration/gi, 'contribution delivered through team collaboration')
  .replace(/\bMRs?\s*!?\d+\b/g, ''))
}

function cleanLinkLabel(l) {
  const label = cleanLine(String(l?.label || '')
    .replace(/\s*\([^)]*\)/g, '')
    .replace(/\bMRs?\s*!?\d+\b/g, 'Merge request')
    .replace(/\s{2,}/g, ' '))
  const friendly =
    label === 'Merge request'
      ? 'View contribution'
      : label === 'Frontend Merge request'
        ? 'Frontend contribution'
        : label === 'Backend Merge request'
          ? 'Backend contribution'
          : label
  return { ...l, label: friendly || 'View contribution' }
}

function cleanCaseStudy(cs)  {
  const { mediaNeeds, evidence, ...rest } = cs
  void mediaNeeds
  void evidence
  return {
    ...rest,
    highlights: (cs.evidence || []).map((e) => cleanLine(String(e)
      .replace(/ available for verification/g, '')
      .replace(/\binspected \(/g, 'covering ('))),
    challengesAndSolutions: (cs.challengesAndSolutions || []).map((x) => ({
      challenge: cleanLine(x.challenge),
      solution: cleanContributionText(x.solution),
    })),
    solution: cleanContributionText(cs.solution),
    architectureSummary: cleanLine(String(cs.architectureSummary || '')
      .replace(/ in the repo evidence/g, ' in the repository')),
    myRole: cleanContributionText(cs.myRole),
    ...(cs.teamRole ? { teamRole: cleanContributionText(cs.teamRole) } : {}),
    limitations: (cs.limitations || []).map((l) => cleanLine(l)),
    keyFeatures: (cs.keyFeatures || []).map((f) => cleanLine(f)),
  }
}

function cleanProjectText(t) {
  return String(t || '')
  .replace(/The repository is incomplete and not reproducible without missing dataset\/model\/template assets\./g,
    'Reproducing the full pipeline requires dataset, model and template assets that are not included in the repository snapshot.')
  .replace(/currently incomplete and not runnable without missing artifacts/g, 'relies on cached model artifacts to run')
  .replace(/\s+/g, ' ')
  .trim()
}

const publishableExperience = {
  presentation: experiencePresentation,
  openSourceContributions: (experience.openSourceContributions || [])
    .filter((c) => c.publishable && !c.internal)
    .map((c) => ({
      id: c.id,
      experienceId: c.experienceId,
      projectGroup: c.projectGroup,
      title: cleanContributionText(c.title),
      summary: cleanContributionText(c.summary),
      links: (c.links || []).map(cleanLinkLabel),
      skillIds: c.skillIds || [],
    })),
}

const publishableProfile = {
  name: profile.identity?.preferredName || 'Keerthana Bingi',
  headline: profile.identity?.headline,
  location: profile.identity?.location,
  github: 'https://github.com/BINGI-KEERTHANA',
  gitlab: site.contact?.gitlab?.publish ? site.contact.gitlab.value : null,
  linkedin: site.contact?.linkedin?.publish ? site.contact.linkedin.value : null,
  email: site.contact?.email?.publish ? site.contact.email.value : null,
}

const out = {
  meta: { generatedAt: new Date().toISOString(), mode },
  site: {
    ...site,
    meta: undefined,
    hero: { ...site.hero, proofPoints: undefined, tertiaryCta: undefined },
    sectionLabels: undefined,
    contact: Object.fromEntries(
      Object.entries(site.contact || {}).map(([key, value]) => {
        if (!value || typeof value !== 'object') return [key, value]
        const { note, approvalRequired, ...safe } = value
        void note
        void approvalRequired
        return [key, safe]
      }),
    ),
  },
  profile: publishableProfile,
  projects: publishableProjects,
  skills: filteredSkills,
  mapping: filteredMapping,
  experience: publishableExperience,
  experienceCopy: {
    contributionGroups: experienceCopy.contributionGroups,
    displayRules: {},
  },
  skillsPresentation: {
    ...skillsPresentation,
    meta: undefined,
    statusDisplay: undefined,
    defaultView: {
      ...skillsPresentation.defaultView,
      description: 'A focused summary view of core technologies.',
    },
    fullView: {
      ...skillsPresentation.fullView,
      description: 'The complete list of technologies across all categories.',
    },
  },
  certifications: {
    ...certs,
    meta: undefined,
    certifications: certs.certifications
      .filter((c) => c.status !== 'unverified')
      .map((c) => ({
        id: c.id,
        name: c.name,
        issuer: c.issuer,
        dateLabel: String(c.dateLabel || '')
          .replace(/\s*\([^)]*scan[^)]*\)/gi, '')
          .replace(/\s*\([^)]*resume versions only[^)]*\)/gi, '')
          .trim(),
        status: c.status,
        publishable: c.publishable,
        skillIds: c.skillIds || [],
      })),
    achievements: (certs.achievements || []).map((a) => ({
      id: a.id,
      title: String(a.title || '').replace(/\s*\(Merged\)/i, '').trim(),
      dateLabel: a.dateLabel,
      summary: cleanContributionText(String(a.summary || '')
        .replace(/^Merged\s+/i, '')
        .replace(/\s*\(PR\s*#\d+\s*merged\)/gi, '')
        .replace(/\s*PR\s*#\d+\s*merged/gi, '')),
      publishable: a.publishable,
    })),
  },
}

  const cleaned = deepScrub(out)
  // Always write active content for the current build mode.
  write(activeContentPath, cleaned)
  // Persist local preview content separately. Never overwrite tracked public-safe content.
  if (mode !== 'public') {
    write(localContentPath, cleaned)
  }
  console.log(`content generated (${mode}) projects=${publishableProjects.length} skills=${out.skills.length}`)
}

// Resume asset policy:
// - Local mode: sync the original local-only resume into public/resume for preview.
// - Public mode: ensure the actual resume PDF is NOT present in public/ (and therefore not in dist).
const resumeDir = path.join(root, 'public', 'resume')
const localResumeSource = path.join(root, 'local-assets', 'resume', 'BINGI_KEERTHANA_RESUME.pdf')
const publicResumeTarget = path.join(resumeDir, 'BINGI_KEERTHANA_RESUME.pdf')
const obsolete = [
  path.join(resumeDir, 'keerthana-bingi-resume-public-candidate.pdf'),
  path.join(resumeDir, 'keerthana-bingi-resume.pdf'),
]
for (const f of obsolete) { try { fs.rmSync(f, { force: true }) } catch {} }

if (mode === 'public') {
  try { fs.rmSync(publicResumeTarget, { force: true }) } catch {}
  console.log('resume: excluded from public build')
} else {
  if (fs.existsSync(localResumeSource)) {
    fs.mkdirSync(resumeDir, { recursive: true })
    fs.copyFileSync(localResumeSource, publicResumeTarget)
    console.log('resume: synced local-only source -> public/resume')
  } else {
    console.warn('resume: local-only source missing at local-assets/resume/BINGI_KEERTHANA_RESUME.pdf')
  }
}

// Certificate asset policy (owner-approved local-preview integration only):
// - Local mode: sync verified original certificate PDFs into public/certificates for preview.
// - Public mode: physically exclude certificate PDFs from public/ (and therefore dist/).
const certDir = path.join(root, 'public', 'certificates')
const localCertDir = path.join(root, 'local-assets', 'certificates')
const certFiles = [
  'BINGI_KEERTHANA_MICROSOFT_AI900.pdf',
  'BINGI_KEERTHANA_INFOSYS_ML.pdf',
  'BINGI_KEERTHANA_NPTEL_DBMS.pdf',
]

if (mode === 'public') {
  for (const name of certFiles) {
    try { fs.rmSync(path.join(certDir, name), { force: true }) } catch {}
  }
  // Remove any other stray PDFs in public/certificates as defense-in-depth.
  try {
    if (fs.existsSync(certDir)) {
      for (const f of fs.readdirSync(certDir)) {
        if (f.toLowerCase().endsWith('.pdf')) fs.rmSync(path.join(certDir, f), { force: true })
      }
    }
  } catch {}
  console.log('certificates: excluded from public build')
} else {
  fs.mkdirSync(certDir, { recursive: true })
  for (const name of certFiles) {
    const src = path.join(localCertDir, name)
    const dest = path.join(certDir, name)
    if (fs.existsSync(src)) {
      fs.copyFileSync(src, dest)
      console.log(`certificate: synced ${name}`)
    } else {
      console.warn(`certificate: missing local source ${name}`)
    }
  }
}
