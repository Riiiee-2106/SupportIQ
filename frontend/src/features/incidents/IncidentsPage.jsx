import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { DataTable } from '../../components/ui/DataTable.jsx'
import { StatusMark } from '../../components/ui/StatusMark.jsx'
import { incidentsInRange } from '../../data/incidents.js'
import { formatAge } from '../../lib/format.js'
import { useWorkspace } from '../../app/WorkspaceContext.jsx'

export function IncidentsPage() {
  const { environment, range, referenceTime } = useWorkspace()
  const incidents = incidentsInRange(environment, range)
  useEffect(() => {
    document.title = 'Incidents · TraceMind'
  }, [])

  return (
    <div className="tm-page">
      <header className="tm-page-head">
        <h1>Incidents</h1>
        <p className="tm-status">{range.label}. Status changes stay on the case once the investigation view is added.</p>
      </header>
      <section className="tm-panel">
        <DataTable
          caption="Incidents overlapping the selected range"
          empty="No incidents overlap this range."
          rowKey={(incident) => incident.id}
          rows={incidents}
          columns={[
            { key: 'id', header: 'ID', width: '96px', cell: (incident) => <span className="tm-mono">{incident.id}</span> },
            { key: 'severity', header: 'Severity', width: '108px', cell: (incident) => <StatusMark value={incident.severity} /> },
            {
              key: 'title',
              header: 'Incident',
              clipTitle: (incident) => incident.title,
              cell: (incident) => <Link className="tm-link" to={`/incidents/${incident.id}`}>{incident.title}</Link>,
            },
            { key: 'service', header: 'Service', width: '156px', clipTitle: (incident) => incident.serviceId, cell: (incident) => <span className="tm-mono">{incident.serviceId}</span> },
            { key: 'age', header: 'Age', width: '52px', align: 'right', cell: (incident) => <span className="tm-mono">{formatAge(incident.openedAt, referenceTime)}</span> },
            { key: 'status', header: 'Status', width: '132px', cell: (incident) => <StatusMark value={incident.status} /> },
          ]}
        />
      </section>
    </div>
  )
}
