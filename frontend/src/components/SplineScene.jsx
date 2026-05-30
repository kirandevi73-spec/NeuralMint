import { useEffect, useRef, useState } from 'react'

const SPLINE_VIEWER_SRC = 'https://unpkg.com/@splinetool/viewer@1.12.92/build/spline-viewer.js'
const SPLINE_SCRIPT_ID = 'spline-viewer-runtime'

let splineViewerPromise

function loadSplineViewer() {
  if (typeof window === 'undefined') return Promise.resolve()
  if (window.customElements?.get('spline-viewer')) return Promise.resolve()
  if (splineViewerPromise) return splineViewerPromise

  splineViewerPromise = new Promise((resolve, reject) => {
    const existingScript = document.getElementById(SPLINE_SCRIPT_ID)

    if (existingScript) {
      if (existingScript.dataset.loaded === 'true') {
        resolve()
        return
      }

      existingScript.addEventListener('load', resolve, { once: true })
      existingScript.addEventListener('error', reject, { once: true })
      return
    }

    const script = document.createElement('script')
    script.id = SPLINE_SCRIPT_ID
    script.type = 'module'
    script.src = SPLINE_VIEWER_SRC
    script.async = true
    script.addEventListener('load', () => {
      script.dataset.loaded = 'true'
      resolve()
    }, { once: true })
    script.addEventListener('error', reject, { once: true })

    document.head.appendChild(script)
  })

  return splineViewerPromise
}

export default function SplineScene({
  scene,
  title = 'Interactive Spline 3D scene',
  className = '',
  eager = false,
  deferMs = 0,
  eventsTarget = 'global',
  mobileFallback = false,
}) {
  const containerRef = useRef(null)
  const [shouldLoad, setShouldLoad] = useState(false)
  const [viewerReady, setViewerReady] = useState(false)
  const [useStaticFallback, setUseStaticFallback] = useState(false)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return undefined

    const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection
    const slowConnection = connection?.saveData || ['slow-2g', '2g'].includes(connection?.effectiveType)
    const lightDevice = window.matchMedia?.('(max-width: 767px), (hover: none) and (pointer: coarse), (prefers-reduced-motion: reduce)').matches

    if (mobileFallback && (lightDevice || slowConnection)) {
      setUseStaticFallback(true)
      return undefined
    }

    if (eager) {
      const timeoutId = window.setTimeout(() => {
        setShouldLoad(true)
      }, deferMs)

      return () => window.clearTimeout(timeoutId)
    }

    if (!('IntersectionObserver' in window)) {
      setShouldLoad(true)
      return undefined
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setShouldLoad(true)
        observer.disconnect()
      }
    }, { rootMargin: '360px 0px' })

    observer.observe(container)

    return () => observer.disconnect()
  }, [deferMs, eager, mobileFallback])

  useEffect(() => {
    if (!shouldLoad) return undefined

    let active = true

    loadSplineViewer()
      .then(() => {
        if (active) setViewerReady(true)
      })
      .catch(() => {
        if (active) setViewerReady(false)
      })

    return () => {
      active = false
    }
  }, [shouldLoad])

  return (
    <div ref={containerRef} className={`spline-scene ${className} ${useStaticFallback ? 'is-static-fallback' : ''}`} aria-label={title}>
      {useStaticFallback && <div className="spline-scene-static" aria-hidden="true" />}
      {!viewerReady && !useStaticFallback && <div className="spline-scene-loader" aria-hidden="true" />}
      {viewerReady && (
        <spline-viewer
          url={scene}
          loading-anim-type="none"
          events-target={eventsTarget}
        />
      )}
    </div>
  )
}
