import { useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { projects } from '../content/data'
import type { Project } from '../content/types'
import { ProjectCard3D } from '../components/ui/ProjectCard3D'
import { easings } from '../utils/motion'
import { usePageMeta } from '../hooks/usePageMeta'

const filters = ['All', 'Web', 'Android', 'AI/ML', 'Security']

function matchesFilter(project: Project, filter: string) {
  if (filter === 'All') return true
  const tags = `${project.skillIds.join(' ')} ${project.name}`.toLowerCase()
  if (filter === 'Web') return /react|typescript|flask|fastapi|web|vite/.test(tags)
  if (filter === 'Android') return /android|kotlin|capacitor|adb|compose/.test(tags)
  if (filter === 'AI/ML') return /machine-learning|onnx|speech|audio|numpy|opencv|three|tensorflow|nltk/.test(tags)
  if (filter === 'Security') return /security|dns|privacy|network/.test(tags)
  return true
}

export function ProjectsPage() {
  usePageMeta({ title: 'Projects', description: 'Projects by Keerthana Bingi across software development, applied AI, and cyber security.' })
  const [filter, setFilter] = useState('All')
  const filtered = useMemo(() => projects.filter((p) => matchesFilter(p, filter)), [filter])

  return (
    <section className="section" style={{ paddingTop: 56 }}>
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: easings.entrance }}
        >
          <div className="eyebrow">Projects</div>
          <h1 className="section-title" style={{ fontSize: 'clamp(2rem, 3.6vw, 3rem)' }}>
            Projects
          </h1>
          <p className="section-lead">
            Explore my work across software development, artificial intelligence, and cyber security.
          </p>
        </motion.div>

        <motion.div
          role="group"
          aria-label="Filter projects"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.08, ease: easings.entrance }}
          style={{ display: 'flex', gap: 10, flexWrap: 'wrap', margin: '28px 0 30px' }}
        >
          {filters.map((f) => (
            <motion.button
              key={f}
              type="button"
              className={`chip ${filter === f ? 'active' : ''}`}
              onClick={() => setFilter(f)}
              aria-pressed={filter === f}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.96 }}
              style={{ cursor: 'pointer' }}
            >
              {f}
            </motion.button>
          ))}
        </motion.div>

        <motion.div
          layout
          className="projects-grid-cards"
          style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: 24 }}
        >
          <AnimatePresence mode="popLayout">
            {filtered.map((project, index) => (
              <motion.div
                key={project.id}
                layout
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.32, ease: easings.interaction }}
              >
                <ProjectCard3D project={project} index={index} priority={index < 2} />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        {filtered.length === 0 && (
          <div className="card" style={{ padding: 28, color: 'var(--muted)', marginTop: 12 }}>
            No projects match this filter yet.
          </div>
        )}
      </div>
      <style>{`
        @media (max-width: 900px) {
          .projects-grid-cards { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </section>
  )
}

export default ProjectsPage
