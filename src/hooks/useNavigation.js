import { useEffect, useMemo, useRef, useState } from 'react'
import { getNavigationData, getNavState, getRelativeAngle } from '../../lib/radar-system/navigation.js'

const MOVING_SPEED_METERS_PER_SECOND = 0.45
const MOVING_DISTANCE_METERS = 1.5

function formatDistance(distanceMeters, distanceKm) {
  if (!Number.isFinite(distanceMeters)) {
    return 'Locating...'
  }

  if (distanceMeters < 1000) {
    return `${Math.max(0, Math.round(distanceMeters))}m`
  }

  return `${distanceKm.toFixed(2)}km`
}

function useNavigation({ heading, targetLat, targetLng, enabled = true } = {}) {
  const [position, setPosition] = useState({
    userLat: null,
    userLng: null,
    accuracy: null,
  })
  const [isMoving, setIsMoving] = useState(false)
  const [error, setError] = useState(null)
  const previousPositionRef = useRef(null)

  useEffect(() => {
    if (!enabled) {
      return undefined
    }

    if (!navigator.geolocation) {
      return undefined
    }

    const watchId = navigator.geolocation.watchPosition(
      (location) => {
        const { latitude, longitude, accuracy, speed } = location.coords
        const now = location.timestamp || Date.now()
        const previousPosition = previousPositionRef.current
        let moving = Number.isFinite(speed) && speed >= MOVING_SPEED_METERS_PER_SECOND

        if (!moving && previousPosition) {
          const previousDistance = getNavigationData(
            previousPosition.latitude,
            previousPosition.longitude,
            latitude,
            longitude,
          ).distanceMeters
          const elapsedSeconds = Math.max((now - previousPosition.timestamp) / 1000, 0.1)

          moving =
            previousDistance >= MOVING_DISTANCE_METERS ||
            previousDistance / elapsedSeconds >= MOVING_SPEED_METERS_PER_SECOND
        }

        previousPositionRef.current = {
          latitude,
          longitude,
          timestamp: now,
        }

        setPosition({
          userLat: latitude,
          userLng: longitude,
          accuracy,
        })
        setIsMoving(moving)
        setError(null)
      },
      (nextError) => {
        setError(nextError.message || 'Unable to read your location.')
      },
      {
        enableHighAccuracy: true,
        maximumAge: 1000,
        timeout: 15000,
      },
    )

    return () => navigator.geolocation.clearWatch(watchId)
  }, [enabled])

  return useMemo(() => {
    const navigationData = getNavigationData(
      position.userLat,
      position.userLng,
      targetLat,
      targetLng,
    )
    const relativeAngle = getRelativeAngle(navigationData.bearing, heading)
    const hasPosition =
      Number.isFinite(position.userLat) &&
      Number.isFinite(position.userLng) &&
      Number.isFinite(navigationData.distanceMeters)
    const navState = hasPosition
      ? getNavState(navigationData.distanceMeters, relativeAngle, isMoving)
      : 'nav-idle'

    const errorMessage =
      enabled && typeof navigator !== 'undefined' && !navigator.geolocation
        ? 'Geolocation is not available on this device.'
        : error

    return {
      ...position,
      ...navigationData,
      relativeAngle,
      isMoving,
      navState,
      distanceText: formatDistance(navigationData.distanceMeters, navigationData.distanceKm),
      error: errorMessage,
    }
  }, [enabled, error, heading, isMoving, position, targetLat, targetLng])
}

export default useNavigation
