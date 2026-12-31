import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { StatusMark } from '../../components/ui/StatusMark.jsx'
import { incidentById } from '../../data/incidents.js'
import { ENVIRONMENTS } from '../../data/clock.js'
import { formatAge, formatStamp } from '../../lib/format.js'
import { useWorkspace } from '../../app/WorkspaceContext.jsx'

export function IncidentPage() {
  const { incidentId } = useParams()
  const { environment, referenceTime } = useWorkspace()
  const incident = incidentById(incidentId)
  const environmentLabel = ENVIRONMENTS.find((item) => item.id === environment)?.label ?? 'Production'

  useEffect(() => {
    document.title = incident ? `${incident.id} · TraceMind` : 'Incident · TraceMind'
  }, [incident])

  if (!incident || incident.environment !== environment) {
    return (
      <div className="tm-page">
        <header className="tm-page-head">
          <h1>{incidentId}</h1>
          <p className="tm-status">No incident matches {incidentId} in {environmentLabel}.</p>
        </header>
        <p className="tm-note"><Link className="tm-link" to="/incidents">Return to incidents</Link></p>
      </div>
    )
  }

  return (
    <div className="tm-page">
      <header className="tm-page-head">
        <h1>{incident.id}</h1>
        <p className="tm-status">{incident.title}</p>
      </header>
      <section className="tm-panel">
        <dl className="tm-props">
          <div><dt>Severity</dt><dd><StatusMark value={incident.severity} /></dd></div>
          <div><dt>Status</dt><dd><StatusMark value={incident.status} /></dd></div>
          <div><dt>Service</dt><dd><Link className="tm-link tm-mono" to={`/services/${incident.serviceId}`}>{incident.serviceId}</Link></dd></div>
          <div><dt>Related</dt><dd className="tm-mono">{incident.relatedServiceIds.join(', ')}</dd></div>
          <div><dt>Opened</dt><dd className="tm-mono">{formatStamp(incident.openedAt)} · {formatAge(incident.openedAt, referenceTime)}</dd></div>
          <div><dt>Owner</dt><dd>{incident.owner}</dd></div>
        </dl>
      </section>
      <p className="tm-summary">{incident.summary}</p>
    </div>
  )
}
