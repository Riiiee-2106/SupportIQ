import { useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { DataTable } from '../../components/ui/DataTable.jsx'
import { StatusMark } from '../../components/ui/StatusMark.jsx'
import { SERVICES, serviceMetrics } from '../../data/services.js'
import { formatMs, formatPercent } from '../../lib/format.js'
import { presetForDuration } from '../../lib/timeRange.js'
import { useWorkspace } from '../../app/WorkspaceContext.jsx'

const STATE_RANK = { critical: 0, degraded: 1, nominal: 2 }

export function ServicesPage() {
  const { environment, range } = useWorkspace()
  const preset = presetForDuration(range.end - range.start)
  const rows = useMemo(() => {
    return SERVICES.map((service) => ({
      service,
      metrics: serviceMetrics(service, environment, preset),
    })).sort((a, b) => STATE_RANK[a.metrics.state] - STATE_RANK[b.metrics.state] || a.service.id.localeCompare(b.service.id))
  }, [environment, preset])

  useEffect(() => {
    document.title = 'Services · TraceMind'
  }, [])

  return (
    <div className="tm-page">
      <header className="tm-page-head">
        <h1>Services</h1>
        <p className="tm-status">{range.label}. Latency history for a single service is not on this screen yet.</p>
      </header>
      <section className="tm-panel">
        <DataTable
          caption="Services in the selected environment"
          empty="No services in this environment."
          rowKey={(row) => row.service.id}
          rows={rows}
          columns={[
            { key: 'name', header: 'Service', clipTitle: (row) => row.service.id, cell: (row) => <Link className="tm-link tm-mono" to={`/services/${row.service.id}`}>{row.service.id}</Link> },
            { key: 'state', header: 'State', width: '116px', cell: (row) => <StatusMark value={row.metrics.state} /> },
            { key: 'error', header: 'Error', width: '76px', align: 'right', cell: (row) => <span className="tm-mono">{formatPercent(row.metrics.errorRate)}</span> },
            { key: 'p95', header: 'p95', width: '84px', align: 'right', cell: (row) => <span className="tm-mono">{formatMs(row.metrics.p95)}</span> },
          ]}
        />
      </section>
    </div>
  )
}
