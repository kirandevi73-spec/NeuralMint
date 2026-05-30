import { useEffect, useRef, useState } from 'react'

const UNICORN_SDK_SRC = 'https://cdn.jsdelivr.net/gh/hiunicornstudio/unicornstudio.js@v2.1.12/dist/unicornStudio.umd.js'
const UNICORN_SCRIPT_ID = 'unicorn-studio-sdk'

let unicornSdkPromise

function loadUnicornSdk() {
  if (typeof window === 'undefined') return Promise.resolve(null)
  if (window.UnicornStudio?.addScene) return Promise.resolve(window.UnicornStudio)
  if (unicornSdkPromise) return unicornSdkPromise

  unicornSdkPromise = new Promise((resolve, reject) => {
    const existingScript = document.getElementById(UNICORN_SCRIPT_ID)

    if (existingScript) {
      existingScript.addEventListener('load', () => resolve(window.UnicornStudio), { once: true })
      existingScript.addEventListener('error', reject, { once: true })
      return
    }

    const script = document.createElement('script')
    script.id = UNICORN_SCRIPT_ID
    script.src = UNICORN_SDK_SRC
    script.async = true
    script.addEventListener('load', () => resolve(window.UnicornStudio), { once: true })
    script.addEventListener('error', reject, { once: true })
    document.head.appendChild(script)
  })

  return unicornSdkPromise
}

export default function UnicornScene({
  projectId,
  className = '',
  ariaLabel = 'Animated Unicorn Studio WebGL scene',
}) {
  const elementIdRef = useRef(`unicorn-scene-${Math.random().toString(36).slice(2)}`)
  const sceneRef = useRef(null)
  const [status, setStatus] = useState('idle')

  useEffect(() => {
    if (typeof window === 'undefined') return undefined
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined
    if (window.matchMedia?.('(max-width: 767px), (hover: none) and (pointer: coarse)').matches) return undefined

    const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection
    if (connection?.saveData || ['slow-2g', '2g'].includes(connection?.effectiveType)) return undefined

    let active = true

    const timeoutId = window.setTimeout(() => {
      loadUnicornSdk()
        .then((sdk) => {
          if (!active || !sdk?.addScene) return

          return sdk.addScene({
            elementId: elementIdRef.current,
            projectId,
            scale: 0.52,
            dpi: 1,
            fps: 20,
            lazyLoad: true,
            production: true,
            altText: ariaLabel,
            ariaLabel,
            interactivity: {
              mouse: {
                disableMobile: true,
              },
            },
          })
        })
        .then((scene) => {
          if (!active || !scene) return
          sceneRef.current = scene
          setStatus('ready')
        })
        .catch((error) => {
          console.warn('Unicorn Studio scene unavailable:', error?.message || error)
          if (active) setStatus('error')
        })
    }, 900)

    return () => {
      active = false
      window.clearTimeout(timeoutId)
      sceneRef.current?.destroy?.()
      sceneRef.current = null
    }
  }, [ariaLabel, projectId])

  return (
    <div className={`unicorn-scene ${className} ${status === 'ready' ? 'is-ready' : ''}`} aria-hidden="true">
      <div id={elementIdRef.current} className="unicorn-scene-canvas" />
      {status !== 'ready' && <div className="unicorn-scene-fallback" />}
    </div>
  )
}
