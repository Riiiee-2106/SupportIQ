import { REFERENCE_TIME } from '../data/clock.js'

export const PRESETS = [
  { id: '15m', label: 'Last 15 minutes', ms: 15 * 60 * 1000 },
  { id: '1h', label: 'Last 1 hour', ms: 60 * 60 * 1000 },
  { id: '6h', label: 'Last 6 hours', ms: 6 * 60 * 60 * 1000 },
  { id: '24h', label: 'Last 24 hours', ms: 24 * 60 * 60 * 1000 },
  { id: '7d', label: 'Last 7 days', ms: 7 * 24 * 60 * 60 * 1000 },
]

export function rangeFromPreset(presetId, endMs = REFERENCE_TIME) {
  const preset = PRESETS.find((item) => item.id === presetId) ?? PRESETS[1]
  return {
    start: endMs - preset.ms,
    end: endMs,
    preset: preset.id,
    label: preset.label,
  }
}

export function presetForDuration(durationMs) {
  return PRESETS.reduce((best, preset) => {
    return Math.abs(preset.ms - durationMs) < Math.abs(best.ms - durationMs) ? preset : best
  }).id
}

export function stepFor(spanMs) {
  if (spanMs <= 60 * 60 * 1000) return 60 * 1000
  if (spanMs <= 6 * 60 * 60 * 1000) return 5 * 60 * 1000
  if (spanMs <= 24 * 60 * 60 * 1000) return 15 * 60 * 1000
  return 60 * 60 * 1000
}
