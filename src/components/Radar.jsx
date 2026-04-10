import { useEffect, useRef } from 'react'
import useRadar from '../hooks/useRadar'
import styles from './Radar.module.css'

const RADAR_VIEWBOX_SIZE = 200

const NAV_THEMES = {
  default: {
    accent: '#20a06a',
    sweep: 'rgba(32, 160, 106, 0.18)',
    glowSoft: 'rgba(32, 160, 106, 0.18)',
    glowStrong: 'rgba(32, 160, 106, 0.65)',
  },
  'nav-near': {
    accent: '#d39a1e',
    sweep: 'rgba(211, 154, 30, 0.2)',
    glowSoft: 'rgba(211, 154, 30, 0.2)',
    glowStrong: 'rgba(211, 154, 30, 0.68)',
  },
  'nav-wrong-direction': {
    accent: '#d93b2b',
    sweep: 'rgba(217, 59, 43, 0.2)',
    glowSoft: 'rgba(217, 59, 43, 0.2)',
    glowStrong: 'rgba(217, 59, 43, 0.68)',
  },
  'nav-overshoot': {
    accent: '#d93b2b',
    sweep: 'rgba(217, 59, 43, 0.2)',
    glowSoft: 'rgba(217, 59, 43, 0.2)',
    glowStrong: 'rgba(217, 59, 43, 0.68)',
  },
  arrival: {
    accent: '#08760c',
    sweep: 'rgba(8, 118, 12, 0.2)',
    glowSoft: 'rgba(8, 118, 12, 0.2)',
    glowStrong: 'rgba(8, 118, 12, 0.68)',
  },
}

function getTheme(navState) {
  return NAV_THEMES[navState] || NAV_THEMES.default
}

function drawLine(ctx, x1, y1, x2, y2) {
  ctx.beginPath()
  ctx.moveTo(x1, y1)
  ctx.lineTo(x2, y2)
  ctx.stroke()
}

function drawRadarFrame(canvas, sweepAngle, theme) {
  const ctx = canvas.getContext('2d')

  if (!ctx) {
    return
  }

  const size = Math.max(canvas.getBoundingClientRect().width, 1)
  const devicePixelRatio = window.devicePixelRatio || 1
  const canvasSize = Math.round(size * devicePixelRatio)

  if (canvas.width !== canvasSize || canvas.height !== canvasSize) {
    canvas.width = canvasSize
    canvas.height = canvasSize
  }

  ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0)
  ctx.clearRect(0, 0, size, size)

  const center = size / 2
  const outerRadius = size * 0.45
  const scale = size / RADAR_VIEWBOX_SIZE
  const sweepRadians = (sweepAngle * Math.PI) / 180 - Math.PI / 2
  const sweepX = center + outerRadius * Math.cos(sweepRadians)
  const sweepY = center + outerRadius * Math.sin(sweepRadians)

  ctx.fillStyle = '#ffffff'
  ctx.beginPath()
  ctx.arc(center, center, outerRadius, 0, Math.PI * 2)
  ctx.fill()

  ctx.save()
  ctx.beginPath()
  ctx.arc(center, center, outerRadius, 0, Math.PI * 2)
  ctx.clip()

  ctx.strokeStyle = 'rgba(0, 0, 0, 0.25)'
  ctx.lineWidth = 1
  drawLine(ctx, center, center - outerRadius, center, center + outerRadius)
  drawLine(ctx, center - outerRadius, center, center + outerRadius, center)

  const diagonalOffset = outerRadius / Math.SQRT2
  drawLine(
    ctx,
    center - diagonalOffset,
    center - diagonalOffset,
    center + diagonalOffset,
    center + diagonalOffset,
  )
  drawLine(
    ctx,
    center + diagonalOffset,
    center - diagonalOffset,
    center - diagonalOffset,
    center + diagonalOffset,
  )

  ctx.fillStyle = theme.sweep
  ctx.beginPath()
  ctx.moveTo(center, center)
  ctx.arc(center, center, outerRadius, sweepRadians - Math.PI / 5, sweepRadians)
  ctx.closePath()
  ctx.fill()

  ctx.strokeStyle = theme.accent
  ctx.lineWidth = 3.2
  ctx.lineCap = 'round'
  drawLine(ctx, center, center, sweepX, sweepY)

  ctx.strokeStyle = 'rgba(0, 0, 0, 0.55)'
  ctx.lineWidth = 1

  for (let ring = 1; ring <= 4; ring += 1) {
    ctx.beginPath()
    ctx.arc(center, center, (outerRadius * ring) / 4, 0, Math.PI * 2)
    ctx.stroke()
  }

  ctx.restore()

  ctx.strokeStyle = 'rgba(0, 0, 0, 0.8)'
  ctx.lineWidth = 1.6
  ctx.beginPath()
  ctx.arc(center, center, outerRadius, 0, Math.PI * 2)
  ctx.stroke()

  ctx.fillStyle = 'rgba(0, 0, 0, 0.75)'
  ctx.beginPath()
  ctx.moveTo(center, center - outerRadius - 6 * scale)
  ctx.lineTo(center - 6 * scale, center - outerRadius + 4 * scale)
  ctx.lineTo(center + 6 * scale, center - outerRadius + 4 * scale)
  ctx.closePath()
  ctx.fill()

  ctx.fillStyle = '#ffffff'
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.55)'
  ctx.lineWidth = 1.2
  ctx.beginPath()
  ctx.arc(center, center, 6.2 * scale, 0, Math.PI * 2)
  ctx.fill()
  ctx.stroke()

  ctx.fillStyle = 'rgba(0, 0, 0, 0.55)'
  ctx.beginPath()
  ctx.arc(center, center, 2.3 * scale, 0, Math.PI * 2)
  ctx.fill()
}

function Radar({
  relativeAngle,
  angle,
  dotPosition,
  navState = 'nav-idle',
  shouldCenter = false,
  className = '',
  style,
  ...props
}) {
  const canvasRef = useRef(null)
  const radarAngle = Number.isFinite(relativeAngle) ? relativeAngle : angle
  const animatedDotPosition = useRadar(radarAngle, { shouldCenter })
  const resolvedDotPosition = dotPosition || animatedDotPosition
  const theme = getTheme(navState)
  const classNames = [
    styles.radarContainer,
    'radar-container',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  useEffect(() => {
    const canvas = canvasRef.current
    let animationFrame = 0
    let startedAt = 0

    if (!canvas) {
      return undefined
    }

    function animate(timestamp) {
      if (!startedAt) {
        startedAt = timestamp
      }

      const sweepAngle = ((timestamp - startedAt) * 0.09) % 360
      drawRadarFrame(canvas, sweepAngle, theme)
      animationFrame = window.requestAnimationFrame(animate)
    }

    animationFrame = window.requestAnimationFrame(animate)

    return () => window.cancelAnimationFrame(animationFrame)
  }, [theme])

  return (
    <div
      className={classNames}
      aria-hidden="true"
      data-state={navState}
      style={{
        '--radar-accent': theme.accent,
        '--radar-glow-soft': theme.glowSoft,
        '--radar-glow-strong': theme.glowStrong,
        ...style,
      }}
      {...props}
    >
      <canvas ref={canvasRef} className={`${styles.canvas} radar-canvas`} />
      <span
        className={`${styles.targetDot} target-dot`}
        style={{
          left: `${(resolvedDotPosition.x / RADAR_VIEWBOX_SIZE) * 100}%`,
          top: `${(resolvedDotPosition.y / RADAR_VIEWBOX_SIZE) * 100}%`,
        }}
      />
    </div>
  )
}

export default Radar
