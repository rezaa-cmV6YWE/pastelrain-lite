import { useMotionTemplate, useReducedMotion, useSpring, useTransform } from 'motion/react'
import type { PointerEvent } from 'react'

const TILT_SPRING = { stiffness: 260, damping: 24 }

interface TiltOptions {
  /** Largest lean, in degrees, with the pointer at an edge. */
  maxTilt: number
  /** Scale while hovered. */
  hoverScale: number
}

/**
 * Pointer-driven 3D tilt for a hover card: the side under the pointer leans away, a soft glare
 * follows it, and the pointer position is exposed so layers inside can drift at their own depth.
 * Mouse only, and off under reduced motion. Spread `handlers` on an untransformed wrapper, so the
 * tilt never skews the pointer reading.
 */
export function useTilt({ maxTilt, hoverScale }: TiltOptions) {
  const reduceMotion = useReducedMotion()
  // Pointer position across the wrapper, -0.5 (left/top) to 0.5 (right/bottom).
  const pointerX = useSpring(0, TILT_SPRING)
  const pointerY = useSpring(0, TILT_SPRING)
  const hover = useSpring(0, TILT_SPRING)

  const rotateX = useTransform(pointerY, [-0.5, 0.5], [maxTilt, -maxTilt])
  const rotateY = useTransform(pointerX, [-0.5, 0.5], [-maxTilt, maxTilt])
  const scale = useTransform(hover, [0, 1], [1, hoverScale])
  const glareX = useTransform(pointerX, [-0.5, 0.5], ['0%', '100%'])
  const glareY = useTransform(pointerY, [-0.5, 0.5], ['0%', '100%'])
  const glare = useMotionTemplate`radial-gradient(circle at ${glareX} ${glareY}, rgb(255 255 255 / 0.22), transparent 60%)`

  function onPointerMove(event: PointerEvent<HTMLElement>) {
    if (reduceMotion || event.pointerType !== 'mouse') return
    const rect = event.currentTarget.getBoundingClientRect()
    pointerX.set((event.clientX - rect.left) / rect.width - 0.5)
    pointerY.set((event.clientY - rect.top) / rect.height - 0.5)
    hover.set(1)
  }

  function onPointerLeave() {
    pointerX.set(0)
    pointerY.set(0)
    hover.set(0)
  }

  return {
    pointerX,
    pointerY,
    hover,
    rotateX,
    rotateY,
    scale,
    glare,
    handlers: { onPointerMove, onPointerLeave },
  }
}
