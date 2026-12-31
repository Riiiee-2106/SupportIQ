import { REFERENCE_TIME } from './clock.js'
import { CHECKOUT_DEPLOY_AT } from './services.js'

const MINUTE = 60 * 1000
const HOUR = 60 * MINUTE

export const INCIDENTS = [
  {
    id: 'INC-1847',
    title: 'Checkout retries exhausted the payments connection pool',
    severity: 'critical',
    status: 'investigating',
    serviceId: 'payments-gateway',
    relatedServiceIds: ['payments-gateway', 'checkout-api'],
    owner: 'N. Shah',
    openedAt: REFERENCE_TIME - 14 * MINUTE,
    resolvedAt: null,
    environment: 'production',
    summary: 'checkout-api 2.14.3 shortened the upstream timeout. Retry volume climbed, and payments-gateway began refusing new connections.',
  },
  {
    id: 'INC-1842',
    title: 'Identity token issuance failing on one signing replica',
    severity: 'critical',
    status: 'investigating',
    serviceId: 'identity-svc',
    relatedServiceIds: ['identity-svc'],
    owner: 'L. Ortega',
    openedAt: REFERENCE_TIME - 3 * HOUR,
    resolvedAt: null,
    environment: 'production',
    summary: 'A single identity-svc replica is returning 500s from the signer. The other replicas are still issuing tokens.',
  },
  {
    id: 'INC-1839',
    title: 'Notification worker backlog after a broker pause',
    severity: 'high',
    status: 'monitoring',
    serviceId: 'notify-worker',
    relatedServiceIds: ['notify-worker'],
    owner: 'M. Chen',
    openedAt: REFERENCE_TIME - 6 * HOUR,
    resolvedAt: null,
    environment: 'production',
    summary: 'The broker pause cleared. notify-worker is draining a residual backlog and error rate has returned to its baseline.',
  },
  {
    id: 'INC-1822',
    title: 'Search latency after the catalog reindex',
    severity: 'medium',
    status: 'resolved',
    serviceId: 'search-api',
    relatedServiceIds: ['search-api', 'catalog-api'],
    owner: 'A. Okonkwo',
    openedAt: REFERENCE_TIME - 26 * HOUR,
    resolvedAt: REFERENCE_TIME - 20 * HOUR,
    environment: 'production',
    summary: 'The reindex saturated search-api for six hours. Latency recovered after the follower caught up.',
  },
]

const SEVERITY_RANK = { critical: 0, high: 1, medium: 2, low: 3 }
const STATE_RANK = { critical: 0, degraded: 1, nominal: 2 }

export function incidentById(id) {
  return INCIDENTS.find((item) => item.id === id) ?? null
}

export function incidentsInRange(environment, range, { activeOnly = false } = {}) {
  return INCIDENTS.filter((incident) => {
    if (incident.environment !== environment) return false
    const endedAt = incident.resolvedAt ?? Number.POSITIVE_INFINITY
    const overlaps = incident.openedAt <= range.end && endedAt >= range.start
    if (!overlaps) return false
    if (activeOnly && incident.status === 'resolved') return false
    return true
  }).sort((a, b) => {
    const bySeverity = SEVERITY_RANK[a.severity] - SEVERITY_RANK[b.severity]
    if (bySeverity !== 0) return bySeverity
    return b.openedAt - a.openedAt
  })
}

export function openIncidentCount(environment) {
  return INCIDENTS.filter((incident) => incident.environment === environment && incident.status !== 'resolved').length
}

export function compareServiceState(a, b) {
  return STATE_RANK[a] - STATE_RANK[b]
}

export const DEPLOYS = [
  {
    id: 'dep-checkout-2143',
    serviceId: 'checkout-api',
    version: '2.14.3',
    deployedAt: CHECKOUT_DEPLOY_AT,
    environment: 'production',
    errorDelta: 0.014,
  },
  {
    id: 'dep-identity-394',
    serviceId: 'identity-svc',
    version: '3.9.4',
    deployedAt: REFERENCE_TIME - 2 * HOUR,
    environment: 'production',
    errorDelta: 0.001,
  },
  {
    id: 'dep-payments-831',
    serviceId: 'payments-gateway',
    version: '8.3.1',
    deployedAt: REFERENCE_TIME - 6 * HOUR,
    environment: 'production',
    errorDelta: -0.0004,
  },
  {
    id: 'dep-notify-420',
    serviceId: 'notify-worker',
    version: '4.2.0',
    deployedAt: REFERENCE_TIME - 30 * HOUR,
    environment: 'production',
    errorDelta: 0.004,
  },
  {
    id: 'dep-catalog-180',
    serviceId: 'catalog-api',
    version: '1.8.0',
    deployedAt: REFERENCE_TIME - 3 * HOUR,
    environment: 'staging',
    errorDelta: 0.0002,
  },
]

export function deploysInRange(environment, range) {
  return DEPLOYS.filter((deploy) => {
    return deploy.environment === environment && deploy.deployedAt >= range.start && deploy.deployedAt <= range.end
  }).sort((a, b) => b.deployedAt - a.deployedAt)
}
