import { bearing as turfBearing, distance as turfDistance, point } from '@turf/turf'

export const NAV_STATES = {
  MOVING: 'nav-moving',
  NEAR: 'nav-near',
  WRONG_DIRECTION: 'nav-wrong-direction',
  STATIONARY: 'nav-stationary',
  OVERSHOOT: 'nav-overshoot',
  ARRIVAL: 'arrival',
}

export const NAV_THRESHOLDS = {
  arrivalMeters: 50,
  nearMeters: 25,
  overshootMeters: 60,
  wrongDirectionDegrees: 60,
  overshootDegrees: 135,
}

export function normalizeBearing(angle) {
  if (!Number.isFinite(angle)) {
    return 0
  }

  return ((angle % 360) + 360) % 360
}

export function getNavigationData(userLat, userLng, targetLat, targetLng) {
  const values = [userLat, userLng, targetLat, targetLng].map(Number)

  if (values.some((value) => !Number.isFinite(value))) {
    return {
      distanceMeters: null,
      distanceKm: null,
      bearing: null,
    }
  }

  const [safeUserLat, safeUserLng, safeTargetLat, safeTargetLng] = values
  const userPoint = point([safeUserLng, safeUserLat])
  const targetPoint = point([safeTargetLng, safeTargetLat])
  const distanceKm = turfDistance(userPoint, targetPoint, { units: 'kilometers' })
  const targetBearing = turfBearing(userPoint, targetPoint)

  return {
    distanceMeters: distanceKm * 1000,
    distanceKm,
    bearing: normalizeBearing(targetBearing),
  }
}

export function getRelativeAngle(targetBearing, heading) {
  if (!Number.isFinite(targetBearing) || !Number.isFinite(heading)) {
    return 0
  }

  return ((normalizeBearing(targetBearing) - normalizeBearing(heading) + 540) % 360) - 180
}

export function getNavState(distanceMeters, relativeAngle, isMoving) {
  if (!Number.isFinite(distanceMeters)) {
    return NAV_STATES.STATIONARY
  }

  if (distanceMeters <= NAV_THRESHOLDS.arrivalMeters) {
    return NAV_STATES.ARRIVAL
  }

  if (distanceMeters <= NAV_THRESHOLDS.nearMeters) {
    return NAV_STATES.NEAR
  }

  const absoluteAngle = Math.abs(relativeAngle)

  if (!isMoving) {
    return NAV_STATES.STATIONARY
  }

  if (
    distanceMeters <= NAV_THRESHOLDS.overshootMeters &&
    absoluteAngle >= NAV_THRESHOLDS.overshootDegrees
  ) {
    return NAV_STATES.OVERSHOOT
  }

  if (absoluteAngle >= NAV_THRESHOLDS.wrongDirectionDegrees) {
    return NAV_STATES.WRONG_DIRECTION
  }

  return NAV_STATES.MOVING
}
