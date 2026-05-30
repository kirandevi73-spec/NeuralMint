import { useEffect } from 'react'

const X_RAY_SELECTOR = [
  '.glass-panel',
  '.box-3d',
  '.glass-stat',
  '.wallet-security-card',
  '.sidebar-link',
  '.mobile-nav-item',
].join(',')

export default function XRayHoverRuntime() {
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined
    if (!window.matchMedia?.('(hover: hover) and (pointer: fine)').matches) return undefined

    let activeTarget = null
    let listenersAttached = false
    let idleId
    let timeoutId

    const handlePointerMove = (event) => {
      if (event.pointerType !== 'mouse') return
      const target = event.target.closest?.(X_RAY_SELECTOR)

      if (activeTarget && activeTarget !== target) {
        activeTarget.classList.remove('xray-active')
      }

      activeTarget = target
      if (!target) return

      const rect = target.getBoundingClientRect()
      const x = ((event.clientX - rect.left) / rect.width) * 100
      const y = ((event.clientY - rect.top) / rect.height) * 100

      target.style.setProperty('--xray-x', `${Math.max(0, Math.min(100, x))}%`)
      target.style.setProperty('--xray-y', `${Math.max(0, Math.min(100, y))}%`)
      target.classList.add('xray-active')
    }

    const handlePointerLeave = () => {
      activeTarget?.classList.remove('xray-active')
      activeTarget = null
    }

    const attachListeners = () => {
      listenersAttached = true
      document.addEventListener('pointermove', handlePointerMove, { passive: true })
      document.addEventListener('pointerleave', handlePointerLeave)
    }

    if ('requestIdleCallback' in window) {
      idleId = window.requestIdleCallback(attachListeners, { timeout: 900 })
    } else {
      timeoutId = window.setTimeout(attachListeners, 450)
    }

    return () => {
      if (idleId) window.cancelIdleCallback?.(idleId)
      if (timeoutId) window.clearTimeout(timeoutId)
      if (listenersAttached) {
        document.removeEventListener('pointermove', handlePointerMove)
        document.removeEventListener('pointerleave', handlePointerLeave)
      }
    }
  }, [])

  return null
}
