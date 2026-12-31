import { CHECKOUT_DEPLOY_AT } from './services.js'

const MINUTE = 60 * 1000

function unitNoise(seed) {
  const value = Math.sin(seed * 0.173) * 10000
  return value - Math.floor(value)
}

function quietRate(base, amplitude, t, salt) {
  return Math.max(0, base + (unitNoise(t / MINUTE + salt) - 0.5) * 2 * amplitude)
}

export function errorsPerMinute(environment, service, t) {
  if (environment === 'staging') {
    const base = service === 'payments-gateway' ? 0.35 : 0.22
    const salt = service === 'payments-gateway' ? 4 : 11
    return quietRate(base, 0.15, t, salt)
  }

  if (service === 'payments-gateway') {
    const quiet = quietRate(0.4, 0.25, t, 2)
    if (t < CHECKOUT_DEPLOY_AT) return quiet
    const minutes = (t - CHECKOUT_DEPLOY_AT) / MINUTE
    const ramp = 1 - Math.exp(-minutes / 8)
    return quiet + ramp * (58 + (unitNoise(t / MINUTE + 9) - 0.5) * 16)
  }

  const quiet = quietRate(0.28, 0.16, t, 6)
  if (t < CHECKOUT_DEPLOY_AT) return quiet
  const minutes = (t - CHECKOUT_DEPLOY_AT) / MINUTE
  const ramp = 1 - Math.exp(-minutes / 6)
  return quiet + ramp * (14 + (unitNoise(t / MINUTE + 3) - 0.5) * 6)
}

function roundRate(value) {
  if (value < 10) return Math.round(value * 10) / 10
  return Math.round(value)
}

export function errorSeries(environment, start, end, step) {
  const points = []
  for (let t = start; t <= end; t += step) {
    const sample = t + step / 2
    points.push({
      t,
      payments: roundRate(errorsPerMinute(environment, 'payments-gateway', sample)),
      checkout: roundRate(errorsPerMinute(environment, 'checkout-api', sample)),
    })
  }
  return points
}
