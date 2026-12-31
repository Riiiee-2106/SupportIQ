const clock = new Intl.DateTimeFormat('en-GB', {
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
  timeZone: 'UTC',
})

const dayClock = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
  timeZone: 'UTC',
})

const stamp = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
  timeZone: 'UTC',
})

const numberFormat = new Intl.NumberFormat('en-GB', { maximumFractionDigits: 1 })

export function formatClock(ms) {
  return clock.format(ms)
}

export function formatStamp(ms) {
  return `${stamp.format(ms)} UTC`
}

export function formatAxis(ms, spanMs) {
  if (spanMs > 24 * 60 * 60 * 1000) return dayClock.format(ms)
  return clock.format(ms)
}

export function formatRange(start, end) {
  const startDate = new Date(start)
  const endDate = new Date(end)
  const sameDay = startDate.getUTCDate() === endDate.getUTCDate()
    && startDate.getUTCMonth() === endDate.getUTCMonth()
  if (sameDay) {
    const day = new Intl.DateTimeFormat('en-GB', {
      day: '2-digit',
      month: 'short',
      timeZone: 'UTC',
    }).format(start)
    return `${day} ${formatClock(start)}–${formatClock(end)} UTC`
  }
  return `${dayClock.format(start)} – ${dayClock.format(end)} UTC`
}

export function formatAge(from, now) {
  const minutes = Math.max(0, Math.round((now - from) / 60000))
  if (minutes < 60) return `${minutes}m`
  const hours = Math.round(minutes / 60)
  if (hours < 48) return `${hours}h`
  return `${Math.round(hours / 24)}d`
}

export function formatPercent(rate) {
  return `${(rate * 100).toFixed(2)}%`
}

export function formatDelta(ratePoints) {
  const points = ratePoints * 100
  const sign = points > 0 ? '+' : ''
  return `${sign}${points.toFixed(2)} pp`
}

export function formatMs(value) {
  return `${new Intl.NumberFormat('en-GB', { maximumFractionDigits: 0 }).format(Math.round(value))} ms`
}

export function formatRate(value) {
  return numberFormat.format(value < 10 ? Math.round(value * 10) / 10 : Math.round(value))
}
