import { describe, it, expect } from 'vitest'
import { content, projects, skills, flagshipProjects, getProjectsForSkill } from '../src/content/data'

describe('content integrity', () => {
  it('has the expected project set for the active content mode', () => {
    const ids = projects.map((p) => p.id)
    expect(ids).not.toContain('lane-detection-system')
    expect(ids).not.toContain('ai-disease-outbreak')
    if (content.meta?.mode === 'local') {
      expect(projects).toHaveLength(8)
    } else {
      expect(projects).toHaveLength(6)
    }
  })
  it('has 3 flagships in local mode', () => {
    if (content.meta?.mode === 'local') {
      expect(flagshipProjects).toHaveLength(3)
      expect(flagshipProjects.map((p) => p.id).sort()).toEqual(['corpus-insight-hub', 'exohabitai', 'iot-guardian'])
    } else {
      // Public-safe generated content omits tier metadata by design.
      expect(flagshipProjects).toHaveLength(0)
    }
  })
  it('has 48 skills', () => {
    expect(skills).toHaveLength(48)
  })
  it('maps python to projects', () => {
    const names = getProjectsForSkill('python').map((p) => p.id)
    expect(names).toContain('exohabitai')
    expect(names).toContain('iot-guardian')
  })
})
