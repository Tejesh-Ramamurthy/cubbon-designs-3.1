export const SETTINGS_STORAGE_KEY = 'cubbon.navigator.settings'

export const DEFAULT_SETTINGS = {
  targetLat: 12.97635,
  targetLng: 77.59293,
  smoothingFactor: 0.18,
  outlierThreshold: 70,
}

function toFiniteNumber(value, fallback) {
  const number = Number(value)

  return Number.isFinite(number) ? number : fallback
}

export function sanitizeSettings(settings = {}) {
  return {
    targetLat: toFiniteNumber(settings.targetLat, DEFAULT_SETTINGS.targetLat),
    targetLng: toFiniteNumber(settings.targetLng, DEFAULT_SETTINGS.targetLng),
    smoothingFactor: Math.min(
      Math.max(toFiniteNumber(settings.smoothingFactor, DEFAULT_SETTINGS.smoothingFactor), 0),
      1,
    ),
    outlierThreshold: Math.min(
      Math.max(toFiniteNumber(settings.outlierThreshold, DEFAULT_SETTINGS.outlierThreshold), 1),
      180,
    ),
  }
}

export function loadSettings() {
  if (typeof window === 'undefined') {
    return DEFAULT_SETTINGS
  }

  try {
    const savedSettings = window.localStorage.getItem(SETTINGS_STORAGE_KEY)

    if (!savedSettings) {
      return DEFAULT_SETTINGS
    }

    return sanitizeSettings(JSON.parse(savedSettings))
  } catch {
    return DEFAULT_SETTINGS
  }
}

export function saveSettings(settings) {
  const nextSettings = sanitizeSettings(settings)

  if (typeof window !== 'undefined') {
    window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(nextSettings))
  }

  return nextSettings
}
