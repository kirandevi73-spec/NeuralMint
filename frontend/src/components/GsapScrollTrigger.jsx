import { useEffect, useRef } from 'react'

let scrollRuntimePromise

function loadScrollRuntime() {
  if (!scrollRuntimePromise) {
    scrollRuntimePromise = Promise.all([
      import('gsap'),
      import('gsap/ScrollTrigger'),
    ]).then(([gsapModule, scrollModule]) => ({
      gsap: gsapModule.gsap,
      ScrollTrigger: scrollModule.ScrollTrigger,
    }))
  }

  return scrollRuntimePromise
}

export default function GsapScrollTrigger({
  children,
  className = '',
  start = 'top 88%',
  y = 24,
  stagger = 0,
  once = true,
}) {
  const scopeRef = useRef(null)

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const mobileViewport = window.matchMedia('(max-width: 767px), (hover: none) and (pointer: coarse)').matches
    if (!scopeRef.current) return undefined

    if (reduceMotion || mobileViewport) {
      scopeRef.current.classList.add('is-visible')
      return undefined
    }

    let active = true
    let ctx
    let observer

    const animateIn = async () => {
      const { gsap, ScrollTrigger } = await loadScrollRuntime()

      if (!active || !scopeRef.current) return

      gsap.registerPlugin(ScrollTrigger)
      ctx = gsap.context(() => {
      const targets = scopeRef.current.querySelectorAll('[data-scroll-item]')
      const revealTargets = targets.length ? targets : [scopeRef.current]

      gsap.fromTo(
        revealTargets,
        {
          autoAlpha: 0,
          y: Math.min(y, 18),
          scale: 0.995,
        },
        {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          duration: 0.24,
          ease: 'power2.out',
          stagger,
          scrollTrigger: {
            trigger: scopeRef.current,
            start,
            toggleActions: once ? 'play none none none' : 'play none none reverse',
          },
        }
      )
      }, scopeRef)
    }

    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) {
          animateIn().catch(() => {
            scopeRef.current?.classList.add('is-visible')
          })
          observer.disconnect()
        }
      }, { rootMargin: '220px 0px' })
      observer.observe(scopeRef.current)
    } else {
      animateIn().catch(() => {
        scopeRef.current?.classList.add('is-visible')
      })
    }

    return () => {
      active = false
      observer?.disconnect()
      ctx?.revert()
    }
  }, [once, stagger, start, y])

  return (
    <div ref={scopeRef} className={`gsap-scroll-trigger ${className}`}>
      {children}
    </div>
  )
}
