import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { nextSceneRevealStart, originalScrollShare } from './scrollTiming'

gsap.registerPlugin(ScrollTrigger)

const monitorStopStart = 0.50 * originalScrollShare
const monitorStopEnd = 0.58 * originalScrollShare
const monitorSnapPoint = (monitorStopStart + monitorStopEnd) / 2
const approachStart = 0.035 * originalScrollShare

export function useRoomTravel() {
  const travel = useRef({ approach: 0, enter: 0, door: 0 })

  useLayoutEffect(() => {
    const path = travel.current
    const context = gsap.context(() => {
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      gsap.timeline({
        scrollTrigger: {
          trigger: '.page',
          start: 'top top',
          end: 'bottom bottom',
          scrub: reducedMotion ? true : 0.55,
          snap: {
            snapTo: (progress) =>
              progress >= monitorStopStart && progress <= monitorStopEnd ? monitorSnapPoint : progress,
            inertia: false,
            delay: 0.12,
            duration: reducedMotion ? 0 : { min: 0.12, max: 0.25 },
            ease: 'power1.out',
          },
        },
      })
        .to(path, { door: 1, duration: 0.12, ease: 'sine.out' }, 0)
        .to(path, { approach: 1, duration: monitorStopStart - approachStart, ease: 'sine.inOut' }, approachStart)
        .to(path, { enter: 1, duration: nextSceneRevealStart - monitorStopEnd, ease: 'power1.in' }, monitorStopEnd)
        .set(path, {}, 1)
    })
    return () => context.revert()
  }, [])

  return travel
}
