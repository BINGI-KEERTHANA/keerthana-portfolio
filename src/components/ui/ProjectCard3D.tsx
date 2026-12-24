'use client'

import { motion, useReducedMotion, useMotionValue, useSpring, useTransform } from 'motion/react'
import { Link } from 'react-router-dom'
import { ArrowRight, ExternalLink, Github, Gitlab } from 'lucide-react'
import type { Project } from '../../content/types'
import { TechnologyIcon } from './TechnologyIcon'
import {
  getProjectTags,
  primaryExternalDemo,
  projectLogo,
  projectVisualStyle,
  repoHostLabel,
} from '../../utils/projectPresentation'

interface ProjectCard3DProps {
  project: Project
  index?: number
  priority?: boolean
}

export function ProjectCard3D({ project, index = 0, priority = false }: ProjectCard3DProps) {
  const prefersReduced = useReducedMotion()
  const px = useMotionValue(0)
  const py = useMotionValue(0)

  const rotateX = useSpring(useTransform(py, [-0.5, 0.5], [6.5, -6.5]), {
    stiffness: 240,
    damping: 26,
    mass: 0.6,
  })
  const rotateY = useSpring(useTransform(px, [-0.5, 0.5], [-6.5, 6.5]), {
    stiffness: 240,
    damping: 26,
    mass: 0.6,
  })
  const scale = useSpring(1, { stiffness: 240, damping: 26, mass: 0.6 })

  const tags = getProjectTags(project, priority ? 5 : 4)
  const repo = project.repositories?.[0]
  const demo = primaryExternalDemo(project)
  const delay = Math.min(index, 5) * 0.07

  const handleMouseMove = (event: React.MouseEvent<HTMLElement>) => {
    if (prefersReduced) return
    const rect = event.currentTarget.getBoundingClientRect()
    if (rect.width === 0 || rect.height === 0) return
    px.set((event.clientX - rect.left) / rect.width - 0.5)
    py.set((event.clientY - rect.top) / rect.height - 0.5)
  }

  const handleMouseLeave = () => {
    px.set(0)
    py.set(0)
    scale.set(1)
  }

  const handleMouseEnter = () => {
    if (!prefersReduced) scale.set(1.015)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 34 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay }}
      style={{ perspective: 1200, height: '100%' }}
    >
      <motion.article
        className="card project-card-3d"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onMouseEnter={handleMouseEnter}
        style={{
          rotateX: prefersReduced ? 0 : rotateX,
          rotateY: prefersReduced ? 0 : rotateY,
          scale: prefersReduced ? 1 : scale,
          transformStyle: 'preserve-3d',
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          overflow: 'hidden',
          position: 'relative',
        }}
      >
        <Link
          to={`/projects/${project.slug}`}
          className="project-card-visual"
          aria-label={`View ${project.cardTitle || project.name} case study`}
          style={{
            background: projectVisualStyle(project.id),
            minHeight: priority ? 300 : 270,
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            textDecoration: 'none',
            overflow: 'hidden',
            borderBottom: '1px solid var(--line)',
            padding: '28px 24px',
          }}
        >
          <span className="project-card-glow" aria-hidden="true" />
          <span className="project-card-pattern" aria-hidden="true" />
          <span className="project-card-sheen" aria-hidden="true" />

          <motion.img
            src={projectLogo(project.id)}
            alt={`${project.cardTitle || project.name} logo`}
            loading="lazy"
            decoding="async"
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1], delay: delay + 0.05 }}
            style={{
              position: 'relative',
              zIndex: 3,
              display: 'block',
              width: 'auto',
              height: 'auto',
              maxWidth: '78%',
              maxHeight: priority ? 210 : 190,
              objectFit: 'contain',
              filter: 'drop-shadow(0 18px 34px rgba(0,0,0,0.32))',
              transform: 'translateZ(28px)',
            }}
          />
        </Link>

        <div
          style={{
            padding: 24,
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
            flex: 1,
            position: 'relative',
            zIndex: 2,
          }}
        >
          <motion.h3
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: delay + 0.08 }}
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: priority ? 28 : 25,
              lineHeight: 1.15,
              margin: 0,
              letterSpacing: '-0.01em',
            }}
          >
            <Link
              to={`/projects/${project.slug}`}
              style={{ color: 'var(--text)', textDecoration: 'none' }}
            >
              {project.cardTitle || project.name}
            </Link>
          </motion.h3>

          <motion.p
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: delay + 0.14 }}
            style={{ color: 'var(--muted)', lineHeight: 1.7, margin: 0, fontSize: 14.5 }}
          >
            {project.cardDescription || project.summary}
          </motion.p>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 2 }}>
            {tags.map((tag) => (
              <span
                key={tag.id}
                className="chip"
                style={{ gap: 6, padding: '6px 10px', fontSize: 11.5 }}
              >
                <TechnologyIcon skillId={tag.id} size={15} label={tag.label} />
                {tag.label}
              </span>
            ))}
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              flexWrap: 'wrap',
              marginTop: 'auto',
              paddingTop: 8,
            }}
          >
            <Link
              to={`/projects/${project.slug}`}
              style={{
                color: 'var(--text)',
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 7,
                fontWeight: 500,
                fontSize: 14,
              }}
            >
              Case Study <ArrowRight size={15} />
            </Link>
            {repo && (
              <a
                href={repo.url}
                target="_blank"
                rel="noreferrer noopener"
                style={{
                  color: 'var(--dim)',
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: 13.5,
                }}
              >
                {repoHostLabel(repo.url) === 'GitLab' ? <Gitlab size={15} /> : <Github size={15} />}
                {repoHostLabel(repo.url)}
              </a>
            )}
            {demo && (
              <a
                href={demo.url}
                target="_blank"
                rel="noreferrer noopener"
                style={{
                  color: 'var(--dim)',
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: 13.5,
                }}
              >
                <ExternalLink size={15} />
                {demo.label}
              </a>
            )}
          </div>
        </div>
      </motion.article>
    </motion.div>
  )
}

export default ProjectCard3D
