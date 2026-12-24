import { describe, it, expect } from 'vitest'
import { projects, skills, flagshipProjects, getProjectsForSkill } from '../src/content/data'

describe('content integrity', () => {
  it('has 8 selected projects', () => {
    expect(projects).toHaveLength(8)
  })
  it('has 3 flagships', () => {
    expect(flagshipProjects).toHaveLength(3)
    expect(flagshipProjects.map((p) => p.id).sort()).toEqual(['corpus-insight-hub', 'exohabitai', 'iot-guardian'])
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
