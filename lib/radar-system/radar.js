export function getRadarPosition(relativeAngle, radius, centerX, centerY) {
  const radians = (relativeAngle * Math.PI) / 180

  return {
    x: centerX + radius * Math.sin(radians),
    y: centerY - radius * Math.cos(radians),
  }
}

export function lerp(current, target, speed = 0.18) {
  return current + (target - current) * speed
}

export function smoothDotPosition(currentPos, targetPos, speed = 0.18) {
  return {
    x: lerp(currentPos.x, targetPos.x, speed),
    y: lerp(currentPos.y, targetPos.y, speed),
  }
}
