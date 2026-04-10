import { useCallback, useEffect, useRef, useState } from 'react'
import {
  addRecalibrationSample,
  applyHeadingBaseline,
  createRecalibrationSession,
  processHeading,
} from '../../lib/radar-system/compass.js'

function getHeadingFromEvent(event) {
  if (Number.isFinite(event.webkitCompassHeading)) {
    return event.webkitCompassHeading
  }

  if (Number.isFinite(event.alpha)) {
    return 360 - event.alpha
  }

  return null
}

function getNow() {
  return typeof performance === 'undefined' ? Date.now() : performance.now()
}

function useCompass({ smoothingFactor = 0.18, outlierThreshold = 70 } = {}) {
  const [heading, setHeading] = useState(null)
  const [rawHeading, setRawHeading] = useState(null)
  const [isCalibrating, setIsCalibrating] = useState(false)
  const [permissionState, setPermissionState] = useState('unknown')

  const baselineRef = useRef(0)
  const isCalibratingRef = useRef(false)
  const calibrationSessionRef = useRef(null)
  const calibrationTimerRef = useRef(null)
  const prevHeadingRef = useRef(null)
  const smoothedHeadingRef = useRef(null)
  const smoothingFactorRef = useRef(smoothingFactor)
  const outlierThresholdRef = useRef(outlierThreshold)

  useEffect(() => {
    smoothingFactorRef.current = smoothingFactor
    outlierThresholdRef.current = outlierThreshold
  }, [outlierThreshold, smoothingFactor])

  const finishCalibration = useCallback(() => {
    const session = calibrationSessionRef.current

    if (!session) {
      return
    }

    const baseline = addRecalibrationSample(session, null, session.startedAt + session.durationMs)
      .baseline

    if (Number.isFinite(baseline)) {
      baselineRef.current = baseline
      setHeading(0)
    }

    calibrationSessionRef.current = null
    isCalibratingRef.current = false
    setIsCalibrating(false)
  }, [])

  const recalibrate = useCallback(() => {
    calibrationSessionRef.current = createRecalibrationSession(getNow())
    isCalibratingRef.current = true
    setIsCalibrating(true)
    setHeading(0)

    if (calibrationTimerRef.current) {
      window.clearTimeout(calibrationTimerRef.current)
    }

    calibrationTimerRef.current = window.setTimeout(finishCalibration, 5000)

    const orientationEvent = window.DeviceOrientationEvent

    if (orientationEvent?.requestPermission) {
      orientationEvent
        .requestPermission()
        .then((state) => setPermissionState(state))
        .catch(() => setPermissionState('denied'))
    }
  }, [finishCalibration])

  useEffect(() => {
    function handleOrientation(event) {
      const nextRawHeading = getHeadingFromEvent(event)
      const nextHeading = processHeading(
        nextRawHeading,
        prevHeadingRef.current,
        smoothedHeadingRef.current,
        smoothingFactorRef.current,
        outlierThresholdRef.current,
      )

      setRawHeading(nextHeading.rawHeading)

      if (nextHeading.rejected || !Number.isFinite(nextHeading.heading)) {
        return
      }

      prevHeadingRef.current = nextHeading.rawHeading
      smoothedHeadingRef.current = nextHeading.heading

      if (isCalibratingRef.current) {
        const result = addRecalibrationSample(
          calibrationSessionRef.current,
          nextHeading.heading,
          getNow(),
        )

        calibrationSessionRef.current = result.session

        if (result.isComplete) {
          finishCalibration()
        }
      }

      setHeading(applyHeadingBaseline(nextHeading.heading, baselineRef.current))
    }

    window.addEventListener('deviceorientationabsolute', handleOrientation, true)
    window.addEventListener('deviceorientation', handleOrientation, true)

    return () => {
      window.removeEventListener('deviceorientationabsolute', handleOrientation, true)
      window.removeEventListener('deviceorientation', handleOrientation, true)

      if (calibrationTimerRef.current) {
        window.clearTimeout(calibrationTimerRef.current)
      }
    }
  }, [finishCalibration])

  return {
    heading,
    rawHeading,
    isCalibrating,
    permissionState,
    recalibrate,
  }
}

export default useCompass
