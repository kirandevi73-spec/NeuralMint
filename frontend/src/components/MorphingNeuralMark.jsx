import { useEffect, useId, useRef } from 'react'

const corePaths = [
  'M12 32C12 20 22 11 34 11C47 11 55 22 52 36C49 50 37 56 25 52C16 49 12 41 12 32Z',
  'M9 31C14 16 29 8 43 14C57 20 59 40 45 49C32 58 16 51 10 38C8 35 8 33 9 31Z',
  'M13 22C22 9 39 10 49 22C58 33 52 50 37 55C23 60 10 49 10 35C10 29 9 26 13 22Z',
]

let morphRuntimePromise

function loadMorphRuntime() {
  if (!morphRuntimePromise) {
    morphRuntimePromise = Promise.all([
      import('gsap'),
      import('gsap/MorphSVGPlugin'),
    ]).then(([gsapModule, morphModule]) => ({
      gsap: gsapModule.gsap,
      MorphSVGPlugin: morphModule.MorphSVGPlugin,
    }))
  }

  return morphRuntimePromise
}

export default function MorphingNeuralMark({ className = 'w-10 h-10', compact = false }) {
  const svgRef = useRef(null)
  const coreRef = useRef(null)
  const ringRef = useRef(null)
  const nodesRef = useRef(null)
  const gradientId = useId().replace(/:/g, '')

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const lightDevice = window.matchMedia('(max-width: 767px), (hover: none) and (pointer: coarse)').matches
    if (reduceMotion || lightDevice) return undefined

    let active = true
    let ctx
    let idleId
    let timeoutId

    const startMorph = async () => {
      let gsap
      let MorphSVGPlugin

      try {
        const runtime = await loadMorphRuntime()
        gsap = runtime.gsap
        MorphSVGPlugin = runtime.MorphSVGPlugin
      } catch (error) {
        console.warn('MorphSVG animation unavailable:', error?.message || error)
        return
      }

      if (!active || !svgRef.current) return

      gsap.registerPlugin(MorphSVGPlugin)
      ctx = gsap.context(() => {
        gsap.to(coreRef.current, {
          duration: 1.2,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
          morphSVG: { shape: corePaths[1] },
        })

        gsap.to(ringRef.current, {
          duration: 1.6,
          repeat: -1,
          yoyo: true,
          ease: 'power1.inOut',
          morphSVG: { shape: corePaths[2] },
          opacity: 0.85,
        })

        gsap.to(nodesRef.current?.querySelectorAll('circle') || [], {
          duration: 0.8,
          scale: 1.16,
          repeat: -1,
          yoyo: true,
          stagger: 0.08,
          transformOrigin: 'center center',
          ease: 'sine.inOut',
        })

        gsap.to(svgRef.current, {
          duration: 2.8,
          rotate: compact ? 0 : 2.5,
          repeat: -1,
          yoyo: true,
          transformOrigin: '50% 50%',
          ease: 'sine.inOut',
        })
      }, svgRef)
    }

    if ('requestIdleCallback' in window) {
      idleId = window.requestIdleCallback(startMorph, { timeout: 1400 })
    } else {
      timeoutId = window.setTimeout(startMorph, 700)
    }

    return () => {
      active = false
      if (idleId) window.cancelIdleCallback?.(idleId)
      if (timeoutId) window.clearTimeout(timeoutId)
      ctx?.revert()
    }
  }, [compact])

  return (
    <svg
      ref={svgRef}
      className={`morph-neural-mark ${className}`}
      viewBox="0 0 64 64"
      role="img"
      aria-label="Morphing NeuralMint AI mark"
    >
      <defs>
        <radialGradient id={`${gradientId}-core`} cx="34%" cy="24%" r="78%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.96" />
          <stop offset="42%" stopColor="#00fbfb" stopOpacity="0.72" />
          <stop offset="100%" stopColor="#8a2be2" stopOpacity="0.86" />
        </radialGradient>
        <filter id={`${gradientId}-glow`} x="-35%" y="-35%" width="170%" height="170%">
          <feGaussianBlur stdDeviation="3.2" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <path
        ref={ringRef}
        d={corePaths[0]}
        fill="none"
        stroke="#00fbfb"
        strokeWidth="1.35"
        strokeOpacity="0.72"
        filter={`url(#${gradientId}-glow)`}
      />
      <path
        ref={coreRef}
        d={corePaths[0]}
        fill={`url(#${gradientId}-core)`}
        fillOpacity="0.82"
        stroke="rgba(255,255,255,0.62)"
        strokeWidth="0.8"
      />

      <g ref={nodesRef} stroke="#101225" strokeWidth="1.2">
        <line x1="22" y1="25" x2="34" y2="18" stroke="#00fbfb" strokeOpacity="0.62" strokeWidth="1" />
        <line x1="22" y1="25" x2="39" y2="36" stroke="#ffffff" strokeOpacity="0.44" strokeWidth="1" />
        <line x1="34" y1="18" x2="45" y2="28" stroke="#dcb8ff" strokeOpacity="0.52" strokeWidth="1" />
        <line x1="28" y1="43" x2="39" y2="36" stroke="#00fbfb" strokeOpacity="0.58" strokeWidth="1" />
        <circle cx="22" cy="25" r="3.2" fill="#00fbfb" />
        <circle cx="34" cy="18" r="2.8" fill="#ffffff" />
        <circle cx="45" cy="28" r="3" fill="#dcb8ff" />
        <circle cx="39" cy="36" r="3.5" fill="#00fbfb" />
        <circle cx="28" cy="43" r="2.9" fill="#efdbff" />
      </g>
    </svg>
  )
}
