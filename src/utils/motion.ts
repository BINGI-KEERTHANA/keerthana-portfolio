/**
 * Premium Motion System - Consistent animation primitives across the portfolio
 * Uses Framer Motion (motion/react) for DOM animations and R3F for 3D
 */

import { Variants, Transition } from 'motion/react'

/** Standard easing curves */
type EasingTuple = [number, number, number, number]
export const easings: Record<'entrance' | 'interaction' | 'snappy' | 'ambient' | 'sharp', EasingTuple> = {
  /** Premium ease-out for entrances */
  entrance: [0.16, 1, 0.3, 1],
  /** Smooth ease for interactions */
  interaction: [0.25, 0.46, 0.45, 0.94],
  /** Quick response for micro-interactions */
  snappy: [0.34, 1.56, 0.64, 1],
  /** Gentle ease for continuous motion */
  ambient: [0.4, 0, 0.2, 1],
  /** Sharp for UI feedback */
  sharp: [0.4, 0, 1, 1],
}

/** Standard durations (ms) */
export const durations = {
  instant: 50,
  fast: 150,
  normal: 250,
  slow: 400,
  slower: 600,
  entrance: 800,
  cinematic: 1200,
} as const

/** Reduced motion variants - respects prefers-reduced-motion */
export const reducedMotionVariants = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
  transition: { duration: 0.01 },
} as const

/** Page entrance variants - opacity stays visible to avoid blank-screen traps */
export const pageVariants: Variants = {
  initial: { opacity: 1, y: 10 },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: durations.normal / 1000,
      ease: easings.entrance,
    },
  },
  exit: {
    opacity: 1,
    y: -6,
    transition: {
      duration: durations.fast / 1000,
      ease: easings.sharp,
    },
  },
}

/** Section reveal variants */
export const sectionVariants: Variants = {
  initial: { opacity: 0, y: 40 },
  animate: { 
    opacity: 1, 
    y: 0,
    transition: { 
      duration: durations.slower / 1000, 
      ease: easings.entrance 
    } 
  },
}

/** Staggered children variants */
export const staggerContainer: Variants = {
  initial: { opacity: 0 },
  animate: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.1,
    },
  },
}

export const staggerItem: Variants = {
  initial: { opacity: 0, y: 24 },
  animate: { 
    opacity: 1, 
    y: 0,
    transition: { 
      duration: durations.normal / 1000, 
      ease: easings.entrance 
    } 
  },
}

/** Card hover variants */
export const cardHoverVariants = {
  initial: { scale: 1, y: 0, boxShadow: '0 4px 24px rgba(0,0,0,0.15)' },
  hover: { 
    scale: 1.02, 
    y: -8,
    boxShadow: '0 20px 48px rgba(125,211,252,0.15), 0 8px 24px rgba(0,0,0,0.2)',
    transition: { 
      duration: durations.fast / 1000, 
      ease: easings.interaction 
    } 
  },
  tap: { scale: 0.98 },
}

/** Button variants */
export const buttonVariants = {
  initial: { scale: 1 },
  hover: { 
    scale: 1.03,
    transition: { duration: durations.instant / 1000, ease: easings.snappy } 
  },
  tap: { 
    scale: 0.97,
    transition: { duration: durations.instant / 1000, ease: easings.sharp } 
  },
}

/** Technology logo hover variants */
export const techLogoVariants = {
  initial: { scale: 1, rotate: 0, filter: 'drop-shadow(0 0 0 transparent)' },
  hover: { 
    scale: 1.15, 
    rotate: [0, -2, 2, 0],
    filter: 'drop-shadow(0 8px 24px rgba(125,211,252,0.5))',
    transition: { 
      duration: durations.fast / 1000, 
      ease: easings.snappy 
    } 
  },
  tap: { scale: 0.95 },
  selected: {
    scale: 1.1,
    filter: 'drop-shadow(0 0 16px rgba(125,211,252,0.7))',
    transition: { duration: durations.fast / 1000, ease: easings.interaction },
  },
}

/** Navigation link variants */
export const navLinkVariants = {
  initial: { opacity: 0, x: -10 },
  animate: (i: number) => ({
    opacity: 1,
    x: 0,
    transition: { 
      delay: i * 0.06, 
      duration: durations.normal / 1000, 
      ease: easings.entrance 
    } 
  }),
}

/** Modal/sheet variants */
export const modalVariants: Variants = {
  initial: { opacity: 0, scale: 0.95, y: 20 },
  animate: { 
    opacity: 1, 
    scale: 1, 
    y: 0,
    transition: { 
      duration: durations.normal / 1000, 
      ease: easings.entrance 
    } 
  },
  exit: { 
    opacity: 0, 
    scale: 0.95, 
    y: 20,
    transition: { 
      duration: durations.fast / 1000, 
      ease: easings.sharp 
    } 
  },
}

/** Backdrop variants */
export const backdropVariants: Variants = {
  initial: { opacity: 0 },
  animate: { 
    opacity: 1,
    transition: { duration: durations.normal / 1000, ease: easings.entrance } 
  },
  exit: { 
    opacity: 0,
    transition: { duration: durations.fast / 1000, ease: easings.sharp } 
  },
}

/** Scroll-triggered reveal */
export const scrollRevealVariants: Variants = {
  initial: { opacity: 0, y: 50 },
  animate: { 
    opacity: 1, 
    y: 0,
    transition: { 
      duration: durations.slow / 1000, 
      ease: easings.entrance 
    } 
  },
}

/** Skill card variants */
export const skillCardVariants = {
  initial: { opacity: 0, y: 30, scale: 0.95 },
  animate: { 
    opacity: 1, 
    y: 0, 
    scale: 1,
    transition: { 
      duration: durations.normal / 1000, 
      ease: easings.entrance 
    } 
  },
  hover: { 
    scale: 1.03,
    y: -4,
    transition: { duration: durations.fast / 1000, ease: easings.interaction } 
  },
  selected: {
    scale: 1,
    boxShadow: '0 0 0 2px rgba(125,211,252,0.5), 0 12px 40px rgba(125,211,252,0.15)',
    transition: { duration: durations.fast / 1000, ease: easings.interaction },
  },
}

/** Project card 3D tilt variants */
export const projectCard3DVariants = {
  initial: { rotateX: 0, rotateY: 0, scale: 1 },
  hover: (x: number, y: number) => ({
    rotateX: -y * 8,
    rotateY: x * 8,
    scale: 1.03,
    transition: { duration: durations.fast / 1000, ease: easings.interaction },
  }),
  tap: { scale: 0.98 },
}

/** Experience timeline variants */
export const timelineVariants: Variants = {
  initial: { opacity: 0, x: -40 },
  animate: { 
    opacity: 1, 
    x: 0,
    transition: { 
      duration: durations.normal / 1000, 
      ease: easings.entrance 
    } 
  },
}

export const timelineItemVariants: Variants = {
  initial: { opacity: 0, y: 20 },
  animate: { 
    opacity: 1, 
    y: 0,
    transition: { 
      duration: durations.normal / 1000, 
      ease: easings.entrance 
    } 
  },
}

/** Toast/notification variants */
export const toastVariants: Variants = {
  initial: { opacity: 0, y: 100, scale: 0.9 },
  animate: { 
    opacity: 1, 
    y: 0, 
    scale: 1,
    transition: { 
      duration: durations.normal / 1000, 
      ease: easings.snappy 
    } 
  },
  exit: { 
    opacity: 0, 
    y: -50, 
    scale: 0.9,
    transition: { 
      duration: durations.fast / 1000, 
      ease: easings.sharp 
    } 
  },
}

/** Helper to create custom transition */
export function createTransition(
  duration: number = durations.normal,
  ease: EasingTuple = easings.entrance,
  delay: number = 0
): Transition {
  return { duration: duration / 1000, ease, delay }
}

/** Get appropriate variants based on reduced motion preference */
export function getVariants<T extends Variants>(
  normalVariants: T,
  reducedVariants: Variants = reducedMotionVariants
): T {
  const prefersReduced =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  return (prefersReduced ? reducedVariants : normalVariants) as unknown as T
}

export default {
  easings,
  durations,
  pageVariants,
  sectionVariants,
  staggerContainer,
  staggerItem,
  cardHoverVariants,
  buttonVariants,
  techLogoVariants,
  navLinkVariants,
  modalVariants,
  backdropVariants,
  scrollRevealVariants,
  skillCardVariants,
  projectCard3DVariants,
  timelineVariants,
  timelineItemVariants,
  toastVariants,
  createTransition,
}