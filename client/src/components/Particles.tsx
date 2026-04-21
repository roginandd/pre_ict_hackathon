import type { CSSProperties } from 'react'

interface ParticlesProps {
  alphaParticles?: boolean
  cameraDistance?: number
  className?: string
  moveParticlesOnHover?: boolean
  particleBaseSize?: number
  particleCount?: number
  particleColors?: string[]
  particleHoverFactor?: number
  particleSpread?: number
  pixelRatio?: number
  sizeRandomness?: number
  speed?: number
}

export default function Particles({
  alphaParticles = false,
  className,
  moveParticlesOnHover = false,
  particleBaseSize = 120,
  particleColors = ['#93c5fd', '#bfdbfe', '#dbeafe'],
}: ParticlesProps) {
  const style = {
    '--particle-alpha': alphaParticles ? 0.45 : 0.22,
    '--particle-size': `${particleBaseSize}px`,
    '--particle-hover-scale': moveParticlesOnHover ? 1.06 : 1,
    '--particle-color-a': particleColors[0] ?? '#93c5fd',
    '--particle-color-b': particleColors[1] ?? '#bfdbfe',
    '--particle-color-c': particleColors[2] ?? '#dbeafe',
  } as CSSProperties

  return (
    <div
      aria-hidden="true"
      className={className}
      style={{
        ...style,
        background: `
          radial-gradient(circle at 12% 18%, color-mix(in srgb, var(--particle-color-a) calc(var(--particle-alpha) * 100%), transparent) 0%, transparent 30%),
          radial-gradient(circle at 80% 26%, color-mix(in srgb, var(--particle-color-b) calc(var(--particle-alpha) * 100%), transparent) 0%, transparent 26%),
          radial-gradient(circle at 28% 78%, color-mix(in srgb, var(--particle-color-c) calc(var(--particle-alpha) * 100%), transparent) 0%, transparent 24%),
          radial-gradient(circle at 72% 74%, color-mix(in srgb, var(--particle-color-a) calc(var(--particle-alpha) * 100%), transparent) 0%, transparent 28%)
        `,
        transition: 'transform 220ms ease, opacity 220ms ease',
        transform: `scale(var(--particle-hover-scale))`,
      }}
    />
  )
}
