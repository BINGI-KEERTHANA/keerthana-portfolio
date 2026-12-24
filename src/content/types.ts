export type ProjectTier = 'flagship' | 'selected' | string
export type SkillStatus = 'personally-demonstrated' | 'team-used' | 'currently-learning' | 'unverified' | string

export interface ProjectLink { label: string; url: string; type: string }
export interface ProjectRepo { label: string; url: string; type: string; note?: string; publishable?: boolean }
export interface ProjectCaseStudy {
  overview: string
  problem: string
  solution: string
  keyFeatures: string[]
  architectureSummary: string
  myRole: string
  teamRole?: string
  challengesAndSolutions: { challenge: string; solution: string }[]
  highlights: string[]
  statusNote: string
  limitations: string[]
  links: ProjectLink[]
  demoLinks: ProjectLink[]
  mediaNeeds: string[]
}
export interface Project {
  id: string
  slug: string
  name: string
  tier: ProjectTier
  cardTitle: string
  cardDescription: string
  summary: string
  problem: string
  solution: string
  architecture: string
  myRole: string
  status: { label: string }
  ownership: { type: string }
  repositories: ProjectRepo[]
  demos: ProjectLink[]
  skillIds: string[]
  screenshots: unknown[]
  caseStudy: ProjectCaseStudy | null
  publicVisibility: string
}
export interface Skill {
  id: string
  name: string
  category: string
  kind?: string
  status: SkillStatus
  statusLabel: string
  summary: string
  description?: string
  relatedProjectIds: string[]
  relatedExperienceIds: string[]
  relatedContributionIds: string[]
  relatedCertificationIds: string[]
  displayInGraph: boolean
}
export interface MappingLink {
  skillId: string
  targetType: 'project' | 'experience' | 'contribution' | 'certification'
  targetId: string
  relationship: string
}
export interface Mapping {
  links: MappingLink[]
  indexes: {
    bySkill: { skillId: string; projectIds: string[]; experienceIds: string[]; contributionIds: string[]; certificationIds: string[] }[]
    byProject: { projectId: string; skillIds: string[] }[]
  }
}
export interface Contribution {
  id: string
  experienceId: string
  projectGroup: string
  title: string
  summary: string
  links: ProjectLink[]
  skillIds: string[]
}
export interface ExperiencePresentation {
  id: string
  role: string
  organization: string
  period: string
  summary: string
  highlights: string[]
  technologies: string[]
  ownershipNote: string
  relatedProjectIds?: string[]
  links?: { label: string; url: string }[]
}
export interface ContentBundle {
  meta: { mode: string; note: string }
  site: {
    hero: { eyebrow: string; headline: string; role: string; tagline: string; subheadline: string; primaryCta: { label: string; href: string }; secondaryCta: { label: string; href: string }; tertiaryCta: { label: string; href: string; status: string }; proofPoints: { label: string; note: string }[] }
    about: { short: string; long: string[]; technicalInterests: string[]; careerObjective: string; education: { degree: string; institution: string; period: string; statusNote: string; cgpa: string } }
    contact: { headline: string; subtext: string; email: { value: string; publish: boolean }; linkedin: { value: string; publish: boolean; label: string }; github: { value: string; publish: boolean; label: string }; gitlab: { value: string; publish: boolean; label: string }; location: { value: string; publish: boolean } }
    recruiterMode: { label: string; description: string }
  }
  profile: { name: string; location: string; github: string | null; gitlab: string | null; linkedin: string | null; email: string | null; education: unknown[] }
  projects: Project[]
  skills: Skill[]
  mapping: Mapping
  experience: { presentation: ExperiencePresentation[]; openSourceContributions: Contribution[] }
  experienceCopy: { contributionGroups: { id: string; label: string; summary: string; items: string[] }[] }
  skillsPresentation: { defaultView: { groups: { label: string; skillIds: string[] }[] }; fullView: { categories: { id: string; label: string; skillIds: string[] }[] } }
  certifications: { certifications: { id: string; name: string; issuer: string; dateLabel: string; status: string; publishable: boolean; skillIds: string[] }[]; achievements: { id: string; title: string; dateLabel: string; summary: string; publishable: boolean }[] }
}
