import { useEffect, useRef, useState } from 'react'

/**
 * Tracks whether an element is currently intersecting the viewport.
 * Falls back to `true` in environments without IntersectionObserver.
 */
export function useInView<T extends Element>(
  rootMargin: string = '160px',
): [React.RefObject<T | null>, boolean] {
  const ref = useRef<T | null>(null)
  const [inView, setInView] = useState(true)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (typeof IntersectionObserver === 'undefined') {
      setInView(true)
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        if (entry) setInView(entry.isIntersecting)
      },
      { rootMargin, threshold: 0.01 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [rootMargin])

  return [ref, inView]
}

export default useInView
