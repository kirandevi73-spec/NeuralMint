import { useRef } from 'react'

export default function MotionAttractEffect({
  children,
  className = '',
  strength = 14,
  scale = 1.04,
}) {
  const rectRef = useRef(null)

  const simplifyMotion = () => (
    window.matchMedia?.('(prefers-reduced-motion: reduce), (max-width: 767px), (hover: none) and (pointer: coarse)').matches
  )

  const handlePointerEnter = (event) => {
    if (event.pointerType !== 'mouse' || simplifyMotion()) return
    rectRef.current = event.currentTarget.getBoundingClientRect()
    event.currentTarget.style.setProperty('--attract-scale', scale)
  }

  const handlePointerMove = (event) => {
    if (event.pointerType !== 'mouse' || simplifyMotion()) return
    const rect = rectRef.current || event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - rect.left) / rect.width - 0.5
    const y = (event.clientY - rect.top) / rect.height - 0.5

    event.currentTarget.style.setProperty('--attract-x', `${x * strength}px`)
    event.currentTarget.style.setProperty('--attract-y', `${y * strength * 0.75}px`)
  }

  const handlePointerLeave = (event) => {
    rectRef.current = null
    event.currentTarget.style.setProperty('--attract-x', '0px')
    event.currentTarget.style.setProperty('--attract-y', '0px')
    event.currentTarget.style.setProperty('--attract-scale', '1')
  }

  return (
    <div
      className={`motion-attract-effect ${className}`}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      {children}
    </div>
  )
}
