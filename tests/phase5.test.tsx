import { afterEach, describe, expect, it, vi } from 'vitest'
import { render, renderHook, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import {
  content,
  projects,
  skills,
  getContributionGroups,
  getProjectsForSkill,
  getSkillsForProject,
} from '../src/content/data'
import {
  PRIMARY_SKILL_CATEGORY,
  SKILL_CATEGORIES,
  UNIVERSE_CLUSTERS,
  UNIVERSE_CLUSTER_SKILLS,
} from '../src/utils/skillCategories'
import {
  getProjectTags,
  projectOwnershipLabel,
  projectVisualStyle,
  repoHostLabel,
} from '../src/utils/projectPresentation'
import { easings, durations } from '../src/utils/motion'
import { TechnologyIcon } from '../src/components/ui/TechnologyIcon'
import { ProjectCard3D } from '../src/components/ui/ProjectCard3D'
import { FallbackOrbitalGraphic } from '../src/components/3d/OrbitalStaticFallback'
import { Conditional3DRenderer } from '../src/components/ui/ThreeDErrorBoundary'
import { useDevicePerformance, useShouldRender3D } from '../src/hooks/useWebGL'

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

function stubWebGL(kind: 'webgl2' | 'webgl' | 'none') {
  const lose = vi.fn()
  const context =
    kind === 'none'
      ? null
      : ({
          getExtension: (name: string) => (name === 'WEBGL_lose_context' ? { loseContext: lose } : null),
        } as unknown as WebGL2RenderingContext)
  return {
    lose,
    spy: vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation((id) => {
      if (kind === 'webgl2' && id === 'webgl2') return context
      if (kind === 'webgl' && id === 'webgl') return context
      return null
    }),
  }
}

function stubMatchMedia(reduced: boolean) {
  vi.stubGlobal(
    'matchMedia',
    vi.fn().mockImplementation((query: string) => ({
      matches: query.includes('prefers-reduced-motion') ? reduced : false,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  )
}

describe('skills universe categories', () => {
  it('has nine presentation categories and eight 3D clusters', () => {
    expect(SKILL_CATEGORIES).toHaveLength(9)
    expect(UNIVERSE_CLUSTERS).toHaveLength(8)
    expect(UNIVERSE_CLUSTERS.every((c) => c.id !== 'data-viz')).toBe(true)
  })

  it('maps every one of the 48 skills to a primary cluster exactly once', () => {
    const primary = Object.keys(PRIMARY_SKILL_CATEGORY)
    const clustered = UNIVERSE_CLUSTERS.flatMap((c) => UNIVERSE_CLUSTER_SKILLS[c.id])
    expect(clustered).toHaveLength(48)
    expect(new Set(clustered).size).toBe(48)
    expect(new Set(primary).size).toBe(48)
    expect([...clustered].sort()).toEqual(skills.map((s) => s.id).sort())
  })

  it('keeps every category skill id valid and non-empty', () => {
    const valid = new Set(skills.map((s) => s.id))
    for (const category of SKILL_CATEGORIES) {
      expect(category.skillIds.length).toBeGreaterThan(0)
      for (const id of category.skillIds) expect(valid.has(id)).toBe(true)
    }
    for (const category of UNIVERSE_CLUSTERS) {
      expect(category.color).toMatch(/^#[0-9a-f]{6}$/i)
      expect(category.shortLabel.length).toBeLessThanOrEqual(12)
    }
  })

  it('gives every skill a non-empty visitor description', () => {
    expect(skills).toHaveLength(48)
    for (const skill of skills) {
      expect((skill.description || skill.summary || '').trim().length).toBeGreaterThan(8)
    }
  })
})

describe('project presentation helpers', () => {
  it('returns at most the requested number of tags with valid ids', () => {
    const valid = new Set(skills.map((s) => s.id))
    for (const project of projects) {
      const tags = getProjectTags(project, 5)
      expect(tags.length).toBeGreaterThan(0)
      expect(tags.length).toBeLessThanOrEqual(5)
      expect(new Set(tags.map((t) => t.id)).size).toBe(tags.length)
      for (const tag of tags) {
        expect(valid.has(tag.id)).toBe(true)
        expect(tag.label.length).toBeGreaterThan(0)
      }
    }
  })

  it('labels repositories and ownership without internal terms', () => {
    expect(repoHostLabel('https://github.com/a/b')).toBe('GitHub')
    expect(repoHostLabel('https://code.swecha.org/a/b')).toBe('GitLab')
    const team = projects.find((p) => p.ownership?.type === 'team')
    expect(team && projectOwnershipLabel(team)).toBe('Team Project')
    expect(projectOwnershipLabel(projects[0])).toBe('Software Project')
  })

  it('produces a distinct gradient for every project id', () => {
    const styles = new Set(projects.map((p) => projectVisualStyle(p.id)))
    expect(styles.size).toBe(projects.length)
    for (const style of styles) expect(style).toContain('gradient')
  })
})

describe('content relationships and privacy scrub', () => {
  it('keeps expected project counts for active mode and excludes restricted content in public-safe content', () => {
    expect(skills).toHaveLength(48)
    const ids = projects.map((p) => p.id)
    expect(ids).not.toContain('lane-detection-system')
    expect(ids).not.toContain('ai-disease-outbreak')
    if (content.meta?.mode === 'local') {
      expect(projects).toHaveLength(8)
      const localOnly = projects.filter((p) => p.publicVisibility === 'local-only').map((p) => p.id).sort()
      expect(localOnly).toEqual(['ai-disease-outbreak', 'lane-detection-system'])
    } else {
      expect(projects).toHaveLength(6)
      const localOnly = projects.filter((p) => p.publicVisibility === 'local-only').map((p) => p.id)
      expect(localOnly).toEqual([])
    }
    expect(projects.find((p) => p.id === 'exohabitai')?.slug).toBe('exohabitai')
  })

  it('links skills to projects and contributions in both directions', () => {
    const pythonProjects = getProjectsForSkill('python').map((p) => p.id)
    expect(pythonProjects).toContain('exohabitai')
    expect(pythonProjects).toContain('iot-guardian')
    expect(getSkillsForProject('exohabitai').length).toBeGreaterThan(3)
    expect(getProjectBySlugId('exohabitai')).toBeDefined()
  })

  it('provides three contribution groups with expandable contributions', () => {
    const groups = getContributionGroups()
    expect(groups.map((g) => g.id)).toEqual(['ehrs', 'corpus', 'other-swecha'])
    expect(groups.every((g) => g.contributions.length > 0)).toBe(true)
    for (const group of groups) {
      expect(group.label).not.toMatch(/corpus insight hub/i)
    }
  })

  it('does not expose internal verification or audit terminology in visible content', () => {
    const visible = JSON.stringify({
      projects: projects.map(({ tier, ...p }) => {
        void tier
        return p
      }),
      skills: skills.map((s) => ({ name: s.name, description: s.description, summary: s.summary })),
      experience: content.experience,
      contributionGroups: content.experienceCopy,
      site: content.site,
      certifications: content.certifications,
    })
    const forbidden = [
      /verification/i,
      /evidence/i,
      /flagship/i,
      /\bmapped\b/i,
      /MR\s*!?\d+/i,
      /\bmerged\b/i,
      /\bMRs?\b/i,
      /merge request/i,
      /coming soon/i,
      /incomplete/i,
      /unverified/i,
      /proof strip/i,
      /\/home\//,
      /resume-reported/i,
      /scan filename/i,
    ]
    for (const pattern of forbidden) {
      expect(visible).not.toMatch(pattern)
    }
    const about = content.site.about
    expect(about.education.cgpa).toBe('8.49/10')
    expect(about.education.statusNote).toBe('Final-year student')
    const labels = content.experience.openSourceContributions.flatMap((c) =>
      (c.links || []).map((l) => l.label),
    )
    for (const label of labels) expect(label).not.toMatch(/merge request/i)
  })
})

function getProjectBySlugId(id: string) {
  return projects.find((p) => p.id === id)
}

describe('motion primitives', () => {
  it('exposes ordered easing and duration tokens', () => {
    expect(easings.entrance).toHaveLength(4)
    expect(durations.instant).toBeLessThan(durations.fast)
    expect(durations.fast).toBeLessThan(durations.normal)
    expect(durations.normal).toBeLessThan(durations.slow)
    expect(durations.entrance).toBeGreaterThan(durations.slower)
  })
})

describe('3D capability detection and fallback', () => {
  it('reports supported for WebGL2 and releases the probe context', () => {
    stubMatchMedia(false)
    const { lose } = stubWebGL('webgl2')
    const { result } = renderHook(() => useShouldRender3D())
    expect(result.current.shouldRender).toBe(true)
    expect(lose).toHaveBeenCalledTimes(1)
  })

  it('requires WebGL2 and explains WebGL1/unsupported fallbacks', () => {
    stubMatchMedia(false)
    const webgl1 = stubWebGL('webgl')
    const first = renderHook(() => useShouldRender3D())
    expect(first.result.current.shouldRender).toBe(false)
    expect(first.result.current.reason).toBe('WebGL 2.0 required')
    expect(webgl1.lose).toHaveBeenCalledTimes(1)

    stubWebGL('none')
    const second = renderHook(() => useShouldRender3D())
    expect(second.result.current.shouldRender).toBe(false)
    expect(second.result.current.reason).toBe('WebGL not supported')
  })

  it('disables 3D when reduced motion is preferred', async () => {
    stubMatchMedia(true)
    stubWebGL('webgl2')
    const { result } = renderHook(() => useShouldRender3D())
    await waitFor(() => expect(result.current.reason).toBe('Reduced motion preferred'))
    expect(result.current.shouldRender).toBe(false)
  })

  it('classifies device performance for adaptive quality', () => {
    stubMatchMedia(false)
    Object.defineProperty(navigator, 'hardwareConcurrency', { configurable: true, value: 4 })
    Object.defineProperty(navigator, 'deviceMemory', { configurable: true, value: 4 })
    const { result } = renderHook(() => useDevicePerformance())
    expect(result.current).toBe('medium')
  })

  it('renders the no-three static orbital fallback', () => {
    render(<FallbackOrbitalGraphic />)
    expect(
      screen.getByRole('img', { name: /abstract orbital technology sculpture/i }),
    ).toBeInTheDocument()
  })

  it('Conditional3DRenderer renders fallback without mounting 3D content', () => {
    render(
      <Conditional3DRenderer shouldRender={false} fallback={<div>Static fallback</div>}>
        <div>Live 3D</div>
      </Conditional3DRenderer>,
    )
    expect(screen.getByText('Static fallback')).toBeInTheDocument()
    expect(screen.queryByText('Live 3D')).not.toBeInTheDocument()
  })
})

describe('technology logos and project card', () => {
  it('uses official SVG assets for logo-backed skills and preserves labels', () => {
    render(<TechnologyIcon skillId="python" size={32} label="Python" />)
    const img = screen.getByRole('img', { name: 'Python' })
    expect(img).toHaveAttribute('src', '/icons/tech/python.svg')
    expect(img).toHaveAttribute('width', '32')
    expect(img).toHaveAttribute('height', '32')
  })

  it('renders a generic icon for concepts without an official logo', () => {
    render(<TechnologyIcon skillId="data-provenance" size={24} label="Data Provenance" />)
    const fallback = screen.getByRole('img', { name: 'Data Provenance' })
    expect(fallback.tagName.toLowerCase()).toBe('svg')
    expect(fallback).toHaveAttribute('width', '24')
    expect(screen.queryByRole('img', { name: /Data Provenance/ })?.getAttribute('src')).toBeNull()
  })

  it('renders a project card with official tech logos and repository link', () => {
    const project = projects.find((p) => p.id === 'exohabitai')!
    render(
      <MemoryRouter>
        <ProjectCard3D project={project} priority />
      </MemoryRouter>,
    )
    expect(screen.getByRole('heading', { name: /ExoHabitAI-Vision/ })).toBeInTheDocument()
    const logos = screen.getAllByRole('img').filter((el) => el.getAttribute('src')?.startsWith('/icons/tech/'))
    expect(logos.length).toBeGreaterThan(0)
    expect(screen.getAllByRole('link', { name: /github/i }).length).toBeGreaterThan(0)
    expect(screen.getAllByRole('link', { name: /view exohabitai-vision|exohabitai-vision/i }).length).toBeGreaterThan(0)
  })
})
