'use client'

import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

const SCENE_MS = 7200
/** The other scenes load only once the first has had the connection to itself. */
const PRELOAD_REST_MS = 4000

// Food first: the opening photo should say "catering" before any text is read.
const SCENES = [
  { src: '/images/brand/story/individuals.webp', origin: '50% 52%', drift: 'hero-drift-a' },
  { src: '/images/brand/story/business.webp', origin: '50% 42%', drift: 'hero-drift-b' },
  { src: '/images/brand/story/government.webp', origin: '48% 44%', drift: 'hero-drift-c' },
  { src: '/images/brand/story/custom.webp', origin: '46% 42%', drift: 'hero-drift-b' },
] as const

export function HeroStage({ alt }: { alt: string }) {
  const stageRef = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(0)
  const [cycle, setCycle] = useState(0)
  const [reduced, setReduced] = useState(false)
  const [paused, setPaused] = useState(false)
  const [loadRest, setLoadRest] = useState(false)
  const prev = (index - 1 + SCENES.length) % SCENES.length

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setReduced(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  useEffect(() => {
    if (reduced) return
    const timer = window.setTimeout(() => setLoadRest(true), PRELOAD_REST_MS)
    return () => window.clearTimeout(timer)
  }, [reduced])

  useEffect(() => {
    if (reduced) return

    const stage = stageRef.current
    let visible = true
    const observer =
      stage &&
      new IntersectionObserver(
        ([entry]) => {
          visible = entry.isIntersecting
          setPaused(!visible || document.hidden)
        },
        { threshold: 0.2 },
      )
    if (stage && observer) observer.observe(stage)

    const onVis = () => setPaused(document.hidden || !visible)
    document.addEventListener('visibilitychange', onVis)

    const timer = window.setInterval(() => {
      if (document.hidden || !visible) return
      setIndex((current) => (current + 1) % SCENES.length)
      setCycle((current) => current + 1)
    }, SCENE_MS)

    return () => {
      window.clearInterval(timer)
      observer?.disconnect()
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [reduced])

  useEffect(() => {
    const stage = stageRef.current
    if (!stage || reduced) return
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)')
    if (!fine.matches) return

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      const rect = stage.getBoundingClientRect()
      const x = ((event.clientX - rect.left) / rect.width - 0.5) * 12
      const y = ((event.clientY - rect.top) / rect.height - 0.5) * 8
      stage.style.setProperty('--hero-x', `${x.toFixed(2)}px`)
      stage.style.setProperty('--hero-y', `${y.toFixed(2)}px`)
    }
    const onLeave = () => {
      stage.style.setProperty('--hero-x', '0px')
      stage.style.setProperty('--hero-y', '0px')
    }

    stage.addEventListener('pointermove', onMove)
    stage.addEventListener('pointerleave', onLeave)
    return () => {
      stage.removeEventListener('pointermove', onMove)
      stage.removeEventListener('pointerleave', onLeave)
    }
  }, [reduced])

  return (
    <div
      ref={stageRef}
      className={cn('hero-stage', paused && 'is-paused', reduced && 'is-static')}
      aria-hidden
    >
      {SCENES.map((scene, i) => {
        const active = i === index
        const leaving = cycle > 0 && i === prev && !reduced
        return (
          <div
            key={scene.src}
            className={cn('hero-shot', active && 'is-active', leaving && 'is-leaving')}
          >
            <div
              key={active ? `live-${cycle}` : `idle-${i}`}
              className={cn(
                'hero-shot-frame',
                !reduced && (active || leaving) && scene.drift,
              )}
              style={{ transformOrigin: scene.origin }}
            >
              {i === 0 || loadRest ? (
                // Plain img: next/image is unoptimized here, so it would emit no srcset.
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={scene.src}
                  srcSet={`${scene.src.replace('.webp', '-960.webp')} 960w, ${scene.src} 1280w`}
                  sizes="100vw"
                  alt={i === 0 ? alt : ''}
                  decoding="async"
                  fetchPriority={i === 0 ? 'high' : 'low'}
                  className="absolute inset-0 size-full object-cover"
                />
              ) : null}
            </div>
          </div>
        )
      })}

      {!reduced && <div className="hero-light" />}
    </div>
  )
}
