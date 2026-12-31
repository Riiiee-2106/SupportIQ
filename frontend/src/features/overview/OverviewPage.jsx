import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ErrorRateChart } from '../../components/charts/ErrorRateChart.jsx'
import { DataTable } from '../../components/ui/DataTable.jsx'
import { StatusMark } from '../../components/ui/StatusMark.jsx'
import { ENVIRONMENTS, REFERENCE_TIME } from '../../data/clock.js'
import { deploysInRange, incidentsInRange } from '../../data/incidents.js'
import { errorSeries } from '../../data/series.js'
import { SERVICES, serviceMetrics } from '../../data/services.js'
import { formatAge, formatDelta, formatMs, formatPercent, formatRange, formatStamp } from '../../lib/format.js'
import { presetForDuration, stepFor } from '../../lib/timeRange.js'
import { useWorkspace } from '../../app/WorkspaceContext.jsx'

const STATE_RANK = { critical: 0, degraded: 1, nominal: 2 }

function deltaClass(value) {
  if (value > 0.002) return 'tm-tone-critical'
  if (value > 0) return 'tm-tone-degraded'
  if (value < 0) return 'tm-tone-nominal'
  return 'tm-tone-faint'
}

export function OverviewPage() {
  const { environment, range, setCustomRange, referenceTime } = useWorkspace()
  const [inspectAt, setInspectAt] = useState(null)
  const step = stepFor(range.end - range.start)
  const preset = presetForDuration(range.end - range.start)
  const points = useMemo(
    () => errorSeries(environment, range.start, range.end, step),
    [environment, range.start, range.end, step],
  )
  const incidents = useMemo(
    () => incidentsInRange(environment, range, { activeOnly: true }),
    [environment, range],
  )
  const deploys = useMemo(() => deploysInRange(environment, range), [environment, range])
  const services = useMemo(() => {
    return SERVICES.map((service) => ({
      service,
      metrics: serviceMetrics(service, environment, preset),
    })).sort((a, b) => STATE_RANK[a.metrics.state] - STATE_RANK[b.metrics.state] || a.service.id.localeCompare(b.service.id))
  }, [environment, preset])

  useEffect(() => {
    document.title = 'Overview · TraceMind'
  }, [])

  useEffect(() => {
    if (!points.length) {
      setInspectAt(null)
      return
    }
    const peak = points.reduce((best, point) => (point.payments > best.payments ? point : best))
    setInspectAt(peak.t)
  }, [points])

  const environmentLabel = ENVIRONMENTS.find((item) => item.id === environment)?.label ?? 'Production'
  const counts = services.reduce((total, row) => {
    total[row.metrics.state] += 1
    return total
  }, { critical: 0, degraded: 0, nominal: 0 })
  const chartDeploys = deploys.filter((deploy) => deploy.serviceId === 'checkout-api' || deploy.serviceId === 'payments-gateway')

  return (
    <div className="tm-page">
      <header className="tm-page-head">
        <h1>Overview</h1>
        <p className="tm-status">
          {environmentLabel} · {formatRange(range.start, range.end)} · {counts.critical} critical, {counts.degraded} degraded, {counts.nominal} nominal services · {incidents.length} open {incidents.length === 1 ? 'incident' : 'incidents'}
        </p>
      </header>
      <ErrorRateChart
        points={points}
        span={range.end - range.start}
        step={step}
        deploys={chartDeploys}
        inspectAt={inspectAt}
        onInspect={setInspectAt}
        onZoom={setCustomRange}
      />
      <div className="row g-0 tm-panel">
        <div className="col-12 col-xl-7">
          <div className="tm-panel-head">
            <h2>Active incidents</h2>
            <span className="tm-meta">{incidents.length}</span>
          </div>
          <DataTable
            caption="Active incidents in the selected range"
            empty="No open incidents in this range."
            rowKey={(incident) => incident.id}
            rows={incidents}
            columns={[
              {
                key: 'id',
                header: 'ID',
                cell: (incident) => <span className="tm-mono">{incident.id}</span>,
              },
              {
                key: 'severity',
                header: 'Severity',
                cell: (incident) => <StatusMark value={incident.severity} />,
              },
              {
                key: 'title',
                header: 'Incident',
                cell: (incident) => (
                  <Link className="tm-link tm-ellipsis" to={`/incidents/${incident.id}`} title={incident.title}>
                    {incident.title}
                  </Link>
                ),
              },
              {
                key: 'service',
                header: 'Service',
                cell: (incident) => <span className="tm-mono">{incident.serviceId}</span>,
              },
              {
                key: 'age',
                header: 'Age',
                align: 'right',
                className: 'tm-col-optional',
                cell: (incident) => <span className="tm-mono">{formatAge(incident.openedAt, referenceTime)}</span>,
              },
              {
                key: 'status',
                header: 'Status',
                cell: (incident) => <StatusMark value={incident.status} />,
              },
              {
                key: 'owner',
                header: 'Owner',
                className: 'tm-col-optional',
                cell: (incident) => incident.owner,
              },
            ]}
          />
        </div>
        <div className="col-12 col-xl-5 tm-split-right">
          <div className="tm-panel-head">
            <h2>Services</h2>
            <span className="tm-meta">error rate · p95</span>
          </div>
          <DataTable
            caption="Service health for the selected range"
            empty="No services in this environment."
            rowKey={(row) => row.service.id}
            rows={services}
            columns={[
              {
                key: 'name',
                header: 'Service',
                cell: (row) => <Link className="tm-link tm-mono" to={`/services/${row.service.id}`}>{row.service.id}</Link>,
              },
              {
                key: 'state',
                header: 'State',
                cell: (row) => <StatusMark value={row.metrics.state} />,
              },
              {
                key: 'error',
                header: 'Error',
                align: 'right',
                cell: (row) => <span className="tm-mono">{formatPercent(row.metrics.errorRate)}</span>,
              },
              {
                key: 'p95',
                header: 'p95',
                align: 'right',
                cell: (row) => <span className="tm-mono">{formatMs(row.metrics.p95)}</span>,
              },
            ]}
          />
        </div>
      </div>
      <section className="tm-panel">
        <div className="tm-panel-head">
          <h2>Deploys</h2>
          <span className="tm-meta">Error delta is the 30 minutes after versus the 30 minutes before</span>
        </div>
        <DataTable
          caption="Deploys in the selected range"
          empty="No deploys in this range."
          rowKey={(deploy) => deploy.id}
          rows={deploys}
          columns={[
            {
              key: 'time',
              header: 'Deployed',
              cell: (deploy) => (
                <button
                  type="button"
                  className="tm-text-button"
                  onClick={() => {
                    setCustomRange(deploy.deployedAt - 15 * 60 * 1000, Math.min(REFERENCE_TIME, deploy.deployedAt + 30 * 60 * 1000))
                    setInspectAt(deploy.deployedAt)
                  }}
                >
                  {formatStamp(deploy.deployedAt)}
                </button>
              ),
            },
            {
              key: 'service',
              header: 'Service',
              cell: (deploy) => <span className="tm-mono">{deploy.serviceId}</span>,
            },
            {
              key: 'version',
              header: 'Version',
              cell: (deploy) => <span className="tm-mono">{deploy.version}</span>,
            },
            {
              key: 'delta',
              header: 'Error delta',
              align: 'right',
              cell: (deploy) => <span className={`tm-mono ${deltaClass(deploy.errorDelta)}`}>{formatDelta(deploy.errorDelta)}</span>,
            },
          ]}
        />
      </section>
    </div>
  )
}
