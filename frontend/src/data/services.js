import { REFERENCE_TIME } from './clock.js'

const MINUTE = 60 * 1000

const SPIKE = {
  payments: {
    '15m': [0.061, 1040],
    '1h': [0.048, 920],
    '6h': [0.011, 340],
    '24h': [0.0042, 210],
    '7d': [0.0016, 180],
  },
  checkout: {
    '15m': [0.024, 480],
    '1h': [0.016, 410],
    '6h': [0.0038, 220],
    '24h': [0.0012, 160],
    '7d': [0.0006, 140],
  },
  identity: {
    '15m': [0.032, 700],
    '1h': [0.027, 640],
    '6h': [0.009, 280],
    '24h': [0.003, 190],
    '7d': [0.0011, 150],
  },
}

const PRESET_FACTOR = {
  '15m': 1.2,
  '1h': 1,
  '6h': 0.9,
  '24h': 0.82,
  '7d': 0.75,
}

function service(id, profile, productionState, errorRate, p95) {
  return {
    id,
    profile,
    state: {
      production: productionState,
      staging: 'nominal',
    },
    base: {
      production: { errorRate, p95 },
      staging: { errorRate: errorRate * 0.55, p95: Math.round(p95 * 0.8) },
    },
  }
}

export const SERVICES = [
  service('payments-gateway', 'payments', 'critical', 0.0008, 160),
  service('identity-svc', 'identity', 'critical', 0.0005, 110),
  service('checkout-api', 'checkout', 'degraded', 0.0006, 130),
  service('inventory-svc', 'nominal', 'nominal', 0.0004, 86),
  service('cart-svc', 'nominal', 'nominal', 0.0005, 92),
  service('catalog-api', 'nominal', 'nominal', 0.0003, 70),
  service('fraud-svc', 'nominal', 'nominal', 0.0008, 120),
  service('ledger-svc', 'nominal', 'nominal', 0.0002, 64),
  service('search-api', 'nominal', 'nominal', 0.0006, 140),
  service('notify-worker', 'nominal', 'nominal', 0.0009, 210),
  service('media-svc', 'nominal', 'nominal', 0.0003, 180),
  service('webhook-dispatcher', 'nominal', 'nominal', 0.0007, 160),
]

export function serviceById(id) {
  return SERVICES.find((item) => item.id === id) ?? null
}

export function serviceMetrics(serviceRecord, environment, presetId) {
  if (environment === 'production' && SPIKE[serviceRecord.profile]) {
    const [errorRate, p95] = SPIKE[serviceRecord.profile][presetId]
    return { errorRate, p95, state: serviceRecord.state.production }
  }
  const factor = PRESET_FACTOR[presetId]
  const base = serviceRecord.base[environment]
  return {
    errorRate: base.errorRate * factor,
    p95: base.p95 * (0.92 + factor * 0.08),
    state: serviceRecord.state[environment],
  }
}

export const CHECKOUT_DEPLOY_AT = REFERENCE_TIME - 47 * MINUTE
