import { useEffect, useMemo, useRef, useState } from 'react'
import { getRadarPosition, smoothDotPosition } from '../../lib/radar-system/radar.js'

function getDistance(currentPos, targetPos) {
  return Math.hypot(targetPos.x - currentPos.x, targetPos.y - currentPos.y)
}

function useRadar(
  relativeAngle,
  {
    radius = 90,
    centerX = 100,
    centerY = 100,
    speed = 0.22,
    shouldCenter = false,
  } = {},
) {
  const center = useMemo(() => ({ x: centerX, y: centerY }), [centerX, centerY])
  const [position, setPosition] = useState(center)
  const targetPositionRef = useRef(center)

  const targetPosition = useMemo(() => {
    if (shouldCenter || !Number.isFinite(relativeAngle)) {
      return center
    }

    return getRadarPosition(relativeAngle, radius, centerX, centerY)
  }, [center, centerX, centerY, radius, relativeAngle, shouldCenter])

  useEffect(() => {
    targetPositionRef.current = targetPosition
  }, [targetPosition])

  useEffect(() => {
    let animationFrame = 0

    function animate() {
      setPosition((currentPosition) => {
        const target = targetPositionRef.current

        if (getDistance(currentPosition, target) < 0.35) {
          return target
        }

        return smoothDotPosition(currentPosition, target, speed)
      })

      animationFrame = window.requestAnimationFrame(animate)
    }

    animationFrame = window.requestAnimationFrame(animate)

    return () => window.cancelAnimationFrame(animationFrame)
  }, [speed])

  return shouldCenter ? center : position
}

export default useRadar
