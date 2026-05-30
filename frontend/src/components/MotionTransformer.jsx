import { useRef } from 'react'

export default function MotionTransformer({
  children,
  className = '',
  intensity = 0.72,
  lift = 5,
  scale = 1.008,
}) {
  const rectRef = useRef(null)

  const simplifyMotion = () => (
    window.matchMedia?.('(prefers-reduced-motion: reduce), (max-width: 767px), (hover: none) and (pointer: coarse)').matches
  )

  const handlePointerEnter = (event) => {
    if (event.pointerType !== 'mouse' || simplifyMotion()) return
    rectRef.current = event.currentTarget.getBoundingClientRect()
    event.currentTarget.style.setProperty('--motion-scale', scale)
  }

  const handlePointerMove = (event) => {
    if (event.pointerType !== 'mouse' || simplifyMotion()) return
    const rect = rectRef.current || event.currentTarget.getBoundingClientRect()
    const pointerX = (event.clientX - rect.left) / rect.width - 0.5
    const pointerY = (event.clientY - rect.top) / rect.height - 0.5

    event.currentTarget.style.setProperty('--tilt-x', `${pointerY * -10 * intensity}deg`)
    event.currentTarget.style.setProperty('--tilt-y', `${pointerX * 12 * intensity}deg`)
    event.currentTarget.style.setProperty('--move-x', `${pointerX * lift * 0.36}px`)
    event.currentTarget.style.setProperty('--move-y', `${pointerY * lift * 0.32}px`)
  }

  const handlePointerLeave = (event) => {
    rectRef.current = null
    event.currentTarget.style.setProperty('--tilt-x', '0deg')
    event.currentTarget.style.setProperty('--tilt-y', '0deg')
    event.currentTarget.style.setProperty('--move-x', '0px')
    event.currentTarget.style.setProperty('--move-y', '0px')
    event.currentTarget.style.setProperty('--motion-scale', '1')
  }

  return (
    <div
      className={`motion-transformer ${className}`}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      {children}
    </div>
  )
}
