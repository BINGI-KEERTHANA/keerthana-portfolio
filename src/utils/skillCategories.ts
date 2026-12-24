import { Code2, Layout, Server, Database, Brain, ShieldCheck, Smartphone, BarChart3, CheckCircle2 } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

export interface SkillCategoryMeta {
  id: string
  label: string
  shortLabel: string
  /** Hex color used by both CSS and the 3D scene */
  color: string
  icon: LucideIcon
  skillIds: string[]
}

/**
 * Presentation categories for the skills grid and 3D universe.
 * Mirrors content/skills-presentation.json fullView categories.
 * A few skills intentionally appear in more than one category in the grid;
 * the 3D universe places each skill in its primary (first) category.
 */
export const SKILL_CATEGORIES: SkillCategoryMeta[] = [
  {
    id: 'languages',
    label: 'Programming Languages',
    shortLabel: 'Languages',
    color: '#7dd3fc',
    icon: Code2,
    skillIds: ['python', 'typescript', 'javascript', 'java', 'kotlin', 'sql'],
  },
  {
    id: 'frontend',
    label: 'Frontend Development',
    shortLabel: 'Frontend',
    color: '#38bdf8',
    icon: Layout,
    skillIds: ['html-css', 'react', 'vite', 'tailwind-css', 'three-js', 'internationalization'],
  },
  {
    id: 'backend',
    label: 'Backend Development',
    shortLabel: 'Backend',
    color: '#f59e0b',
    icon: Server,
    skillIds: ['flask', 'fastapi', 'rest-api-design', 'sqlalchemy', 'alembic', 'redis', 'socket-io', 'jwt-auth'],
  },
  {
    id: 'databases',
    label: 'Databases',
    shortLabel: 'Databases',
    color: '#60a5fa',
    icon: Database,
    skillIds: ['postgresql', 'sqlite'],
  },
  {
    id: 'ai-ml',
    label: 'Artificial Intelligence & Machine Learning',
    shortLabel: 'AI / ML',
    color: '#fb923c',
    icon: Brain,
    skillIds: [
      'machine-learning', 'numpy', 'pandas', 'matplotlib', 'opencv', 'onnx-runtime',
      'speech-synthesis', 'indic-language-processing', 'audio-signal-analysis', 'gradio',
      'tensorflow-keras', 'nltk',
    ],
  },
  {
    id: 'security-networking',
    label: 'Cyber Security & Networking',
    shortLabel: 'Security',
    color: '#a78bfa',
    icon: ShieldCheck,
    skillIds: ['dns-networking', 'application-security', 'privacy-by-design', 'linux'],
  },
  {
    id: 'android',
    label: 'Android Development',
    shortLabel: 'Android',
    color: '#3ddc84',
    icon: Smartphone,
    skillIds: ['android', 'jetpack-compose', 'capacitor', 'adb'],
  },
  {
    id: 'data-viz',
    label: 'Data Visualization',
    shortLabel: 'Data Viz',
    color: '#2dd4bf',
    icon: BarChart3,
    skillIds: ['three-js', 'matplotlib', 'audio-signal-analysis'],
  },
  {
    id: 'practices',
    label: 'Testing & Development Practices',
    shortLabel: 'Practices',
    color: '#94a3b8',
    icon: CheckCircle2,
    skillIds: ['data-provenance', 'containerization', 'deployment-configuration', 'software-testing', 'technical-documentation', 'git-github-gitlab'],
  },
]

/** 3D clusters: skip categories whose skills are all already placed elsewhere. */
export const UNIVERSE_CLUSTERS: SkillCategoryMeta[] = SKILL_CATEGORIES.filter(
  (c) => c.id !== 'data-viz',
)

/** Map every skill to its first (primary) category. */
export const PRIMARY_SKILL_CATEGORY: Record<string, SkillCategoryMeta> = (() => {
  const map: Record<string, SkillCategoryMeta> = {}
  for (const cat of SKILL_CATEGORIES) {
    for (const id of cat.skillIds) {
      if (!map[id]) map[id] = cat
    }
  }
  return map
})()

export const UNIVERSE_CLUSTER_SKILLS: Record<string, string[]> = (() => {
  const assigned = new Set<string>()
  const result: Record<string, string[]> = {}
  for (const cat of UNIVERSE_CLUSTERS) {
    const ids = cat.skillIds.filter((id) => !assigned.has(id))
    ids.forEach((id) => assigned.add(id))
    result[cat.id] = ids
  }
  return result
})()

export function getCategoryById(id: string): SkillCategoryMeta | undefined {
  return SKILL_CATEGORIES.find((c) => c.id === id)
}
