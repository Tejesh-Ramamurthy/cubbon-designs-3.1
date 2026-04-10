import { normalizeBearing } from './navigation.js'

export const RECALIBRATION_DURATION_MS = 5000

export function shortestAngleDelta(fromAngle, toAngle) {
  return ((normalizeBearing(toAngle) - normalizeBearing(fromAngle) + 540) % 360) - 180
}

export function circularMean(headingsArray) {
  const headings = headingsArray.filter(Number.isFinite)

  if (!headings.length) {
    return null
  }

  const totals = headings.reduce(
    (acc, heading) => {
      const radians = (normalizeBearing(heading) * Math.PI) / 180

      return {
        sin: acc.sin + Math.sin(radians),
        cos: acc.cos + Math.cos(radians),
      }
    },
    { sin: 0, cos: 0 },
  )

  if (totals.sin === 0 && totals.cos === 0) {
    return null
  }

  return normalizeBearing((Math.atan2(totals.sin, totals.cos) * 180) / Math.PI)
}

export function processHeading(
  rawHeading,
  prevHeading,
  smoothedHeading,
  smoothingFactor = 0.18,
  outlierThreshold = 70,
) {
  if (!Number.isFinite(rawHeading)) {
    return {
      heading: Number.isFinite(smoothedHeading) ? smoothedHeading : null,
      rawHeading: null,
      delta: 0,
      rejected: true,
    }
  }

  const nextRawHeading = normalizeBearing(rawHeading)
  const previous = Number.isFinite(prevHeading) ? prevHeading : nextRawHeading
  const delta = shortestAngleDelta(previous, nextRawHeading)

  if (
    Number.isFinite(prevHeading) &&
    Number.isFinite(outlierThreshold) &&
    Math.abs(delta) > outlierThreshold
  ) {
    return {
      heading: Number.isFinite(smoothedHeading) ? smoothedHeading : normalizeBearing(prevHeading),
      rawHeading: nextRawHeading,
      delta,
      rejected: true,
    }
  }

  const alpha = Math.min(Math.max(Number(smoothingFactor) || 0, 0), 1)
  const baseHeading = Number.isFinite(smoothedHeading) ? smoothedHeading : nextRawHeading
  const smoothedDelta = shortestAngleDelta(baseHeading, nextRawHeading)
  const heading = normalizeBearing(baseHeading + smoothedDelta * alpha)

  return {
    heading,
    rawHeading: nextRawHeading,
    delta,
    rejected: false,
  }
}

export function createRecalibrationSession(now = performance.now()) {
  return {
    startedAt: now,
    durationMs: RECALIBRATION_DURATION_MS,
    samples: [],
  }
}

export function addRecalibrationSample(session, heading, now = performance.now()) {
  if (!session) {
    return {
      session: null,
      isComplete: false,
      baseline: null,
    }
  }

  const nextSamples = Number.isFinite(heading)
    ? [...session.samples, normalizeBearing(heading)]
    : session.samples
  const nextSession = {
    ...session,
    samples: nextSamples,
  }
  const isComplete = now - session.startedAt >= session.durationMs

  return {
    session: nextSession,
    isComplete,
    baseline: isComplete ? circularMean(nextSamples) : null,
  }
}

export function applyHeadingBaseline(heading, baseline) {
  if (!Number.isFinite(heading)) {
    return null
  }

  if (!Number.isFinite(baseline)) {
    return normalizeBearing(heading)
  }

  return normalizeBearing(heading - baseline)
}
