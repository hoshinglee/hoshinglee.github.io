import { useLayoutEffect, useMemo, useRef } from 'react'

import type { ScrollProgressSource } from '../scenes/scrollProgress'

function clampProgress(value: number) {
  return Math.min(1, Math.max(0, value))
}

export function useHeroScrollProgress(heroId: string): ScrollProgressSource {
  const valueRef = useRef(0)
  const listenersRef = useRef(new Set<() => void>())
  const source = useMemo<ScrollProgressSource>(
    () => ({
      getCurrent: () => valueRef.current,
      subscribe(listener) {
        listenersRef.current.add(listener)
        return () => listenersRef.current.delete(listener)
      },
    }),
    [],
  )

  useLayoutEffect(() => {
    const hero = document.getElementById(heroId)
    if (!hero) return

    let frame = 0

    const update = () => {
      frame = 0
      const bounds = hero.getBoundingClientRect()
      const heroTop = window.scrollY + bounds.top
      const narrativeRange = Math.max(
        hero.offsetHeight - window.innerHeight * 0.42,
        window.innerHeight * 0.58,
      )
      const next = clampProgress((window.scrollY - heroTop) / narrativeRange)

      if (Math.abs(next - valueRef.current) < 0.0001) return
      valueRef.current = next
      listenersRef.current.forEach((listener) => listener())
    }

    const scheduleUpdate = () => {
      if (frame) return
      frame = window.requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', scheduleUpdate, { passive: true })
    window.addEventListener('resize', scheduleUpdate)
    window.addEventListener('pageshow', scheduleUpdate)
    const restoredFrame = window.requestAnimationFrame(update)

    return () => {
      window.cancelAnimationFrame(frame)
      window.cancelAnimationFrame(restoredFrame)
      window.removeEventListener('scroll', scheduleUpdate)
      window.removeEventListener('resize', scheduleUpdate)
      window.removeEventListener('pageshow', scheduleUpdate)
    }
  }, [heroId, source])

  return source
}
