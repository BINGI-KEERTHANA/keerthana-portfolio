import type { Project } from '../content/types'
import { getSkillById } from '../content/data'

const TAG_ALLOW = new Set([
  'python', 'typescript', 'javascript', 'java', 'kotlin', 'sql', 'html-css', 'react', 'vite',
  'tailwind-css', 'three-js', 'flask', 'fastapi', 'rest-api-design', 'postgresql', 'sqlite',
  'sqlalchemy', 'alembic', 'redis', 'socket-io', 'android', 'jetpack-compose', 'capacitor',
  'adb', 'machine-learning', 'numpy', 'opencv', 'onnx-runtime', 'speech-synthesis', 'gradio',
  'tensorflow-keras', 'nltk', 'matplotlib', 'docker', 'linux', 'git-github-gitlab',
])

const TAG_LABELS: Record<string, string> = {
  'html-css': 'HTML/CSS',
  'three-js': 'Three.js',
  'rest-api-design': 'REST APIs',
  'socket-io': 'Socket.IO',
  'jetpack-compose': 'Jetpack Compose',
  'onnx-runtime': 'ONNX Runtime',
  'speech-synthesis': 'Text-to-Speech',
  'machine-learning': 'Machine Learning',
  'tensorflow-keras': 'TensorFlow/Keras',
}

export interface ProjectTag {
  id: string
  label: string
}

export function getProjectTags(project: Project, limit: number = 5): ProjectTag[] {
  const seen = new Set<string>()
  const tags: ProjectTag[] = []
  for (const id of project.skillIds) {
    if (tags.length >= limit) break
    if (!TAG_ALLOW.has(id)) continue
    const label = TAG_LABELS[id] || getSkillById(id)?.name || id
    if (seen.has(label)) continue
    seen.add(label)
    tags.push({ id, label })
  }
  if (tags.length === 0) {
    return project.skillIds.slice(0, limit).map((id) => ({
      id,
      label: getSkillById(id)?.name || id,
    }))
  }
  return tags
}

export function projectVisualStyle(id: string): string {
  const map: Record<string, string> = {
    exohabitai:
      'radial-gradient(circle at 72% 28%, rgba(125,211,252,.30), transparent 32%), radial-gradient(circle at 24% 72%, rgba(245,158,11,.20), transparent 30%), linear-gradient(135deg,#162235,#0F172A)',
    'iot-guardian':
      'radial-gradient(circle at 28% 30%, rgba(125,211,252,.20), transparent 30%), radial-gradient(circle at 76% 66%, rgba(52,211,153,.14), transparent 30%), linear-gradient(135deg,#121C1A,#0F172A)',
    'corpus-insight-hub':
      'radial-gradient(circle at 76% 24%, rgba(245,158,11,.18), transparent 30%), radial-gradient(circle at 24% 76%, rgba(125,211,252,.20), transparent 30%), linear-gradient(135deg,#1A1C24,#10151D)',
    nirva:
      'radial-gradient(circle at 70% 34%, rgba(52,211,153,.18), transparent 30%), radial-gradient(circle at 28% 72%, rgba(125,211,252,.16), transparent 30%), linear-gradient(135deg,#14201D,#0F172A)',
    'opentv-hub':
      'radial-gradient(circle at 66% 30%, rgba(96,165,250,.22), transparent 30%), radial-gradient(circle at 30% 76%, rgba(245,158,11,.14), transparent 30%), linear-gradient(135deg,#162033,#0F172A)',
    vaanix:
      'radial-gradient(circle at 70% 34%, rgba(244,114,182,.16), transparent 30%), radial-gradient(circle at 30% 72%, rgba(125,211,252,.20), transparent 30%), linear-gradient(135deg,#1D1826,#10151D)',
    'lane-detection-system':
      'radial-gradient(circle at 50% 56%, rgba(250,204,21,.14), transparent 22%), linear-gradient(180deg,#1A2230,#0F172A)',
    'ai-disease-outbreak':
      'radial-gradient(circle at 34% 34%, rgba(248,113,113,.16), transparent 30%), radial-gradient(circle at 70% 72%, rgba(125,211,252,.16), transparent 30%), linear-gradient(135deg,#21181C,#10151D)',
  }
  return map[id] || 'radial-gradient(circle at 70% 30%, rgba(125,211,252,.18), transparent 32%), linear-gradient(135deg,#182235,#0F172A)'
}

export function projectOwnershipLabel(project: Project): string {
  return project.ownership?.type === 'team' ? 'Team Project' : 'Software Project'
}

export function projectLogo(projectId: string): string {
  return `/icons/projects/${projectId}.svg`
}

export function repoHostLabel(url: string): 'GitLab' | 'GitHub' {
  return url.includes('gitlab') || url.includes('swecha') ? 'GitLab' : 'GitHub'
}

export function primaryExternalDemo(project: Project): { label: string; url: string } | null {
  const demo = [...(project.demos || []), ...((project.caseStudy?.demoLinks || []) as Array<{ label?: string; url?: string; type?: string }>)]
    .find((d) => d?.url && /^https?:/i.test(d.url) && !/github\.com|gitlab|swecha\.org/i.test(d.url))
  if (!demo?.url) return null
  return { label: demo.label || 'Live Demo', url: demo.url }
}
