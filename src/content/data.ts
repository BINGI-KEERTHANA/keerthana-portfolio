import raw from '../generated/content.json'
import type { ContentBundle, Project, Skill, Contribution, ExperiencePresentation } from './types'

export const content = raw as unknown as ContentBundle

export const projects = content.projects
export const skills = content.skills
export const experiences: ExperiencePresentation[] = content.experience.presentation
export const contributions = content.experience.openSourceContributions
export const certifications = content.certifications.certifications
export const achievements = content.certifications.achievements

export const flagshipProjects = projects.filter((p) => p.tier === 'flagship')
export const supportingProjects = projects.filter((p) => p.tier !== 'flagship')

export function getProjectBySlug(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug)
}

export function getSkillById(id: string): Skill | undefined {
  return skills.find((s) => s.id === id)
}

export function getProjectsForSkill(skillId: string): Project[] {
  const idx = content.mapping.indexes.bySkill.find((s) => s.skillId === skillId)
  if (!idx) return []
  return idx.projectIds.map((id) => projects.find((p) => p.id === id)).filter(Boolean) as Project[]
}

export function getSkillsForProject(projectId: string): Skill[] {
  const idx = content.mapping.indexes.byProject.find((p) => p.projectId === projectId)
  if (!idx) return []
  return idx.skillIds.map((id) => getSkillById(id)).filter(Boolean) as Skill[]
}

export function getContributionsForSkill(skillId: string): Contribution[] {
  const ids = new Set(content.mapping.links.filter((l) => l.skillId === skillId && l.targetType === 'contribution').map((l) => l.targetId))
  return contributions.filter((c) => ids.has(c.id))
}

export function getProjectSkillLabels(project: Project): string[] {
  return project.skillIds.map((id) => getSkillById(id)?.name || id).slice(0, 6)
}

export const skillCategories = content.skillsPresentation.fullView.categories

export const coreSkillIds = new Set(content.skillsPresentation.defaultView.groups.flatMap((g) => g.skillIds))

export function getContributionGroups() {
  return content.experienceCopy.contributionGroups.map((g) => ({
    ...g,
    contributions: g.items.map((id) => contributions.find((c) => c.id === id)).filter(Boolean) as Contribution[],
  }))
}
