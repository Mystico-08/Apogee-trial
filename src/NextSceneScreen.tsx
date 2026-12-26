import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { nextSceneRevealDuration, nextSceneRevealStart } from './scrollTiming'

gsap.registerPlugin(ScrollTrigger)

export default function NextSceneScreen() {
  const page = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const context = gsap.context(() => {
      const scene = page.current!
      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: '.page',
          start: 'top top',
          end: 'bottom bottom',
          scrub: reducedMotion ? true : 0.55,
        },
      })

      timeline.set(scene, {
        autoAlpha: 0,
        clipPath: 'circle(0% at 50% 50%)',
      }, 0)

      timeline
        .set(scene, { autoAlpha: 1 }, nextSceneRevealStart)
        .to(scene, {
          clipPath: 'circle(75% at 50% 50%)',
          duration: reducedMotion ? 0 : nextSceneRevealDuration,
          ease: 'power2.out',
        }, nextSceneRevealStart)
        .set(scene, {}, 1)
    })

    return () => context.revert()
  }, [])

  return (
    <section ref={page} id="next-scene" className="next-scene-page" aria-label="Next 3D scene" />
  )
}
