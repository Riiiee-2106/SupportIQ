import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { StatusMark } from '../../components/ui/StatusMark.jsx'
import { deploysInRange, incidentsInRange } from '../../data/incidents.js'
import { serviceById, serviceMetrics } from '../../data/services.js'
import { formatMs, formatPercent, formatStamp } from '../../lib/format.js'
import { presetForDuration } from '../../lib/timeRange.js'
import { useWorkspace } from '../../app/WorkspaceContext.jsx'

export function ServicePage() {
  const { serviceId } = useParams()
  const { environment, range } = useWorkspace()
  const service = serviceById(serviceId)
  const preset = presetForDuration(range.end - range.start)

  useEffect(() => {
    document.title = service ? `${service.id} · TraceMind` : 'Service · TraceMind'
  }, [service])

  if (!service) {
    return (
      <div className="tm-page">
        <header className="tm-page-head">
          <h1>{serviceId}</h1>
          <p className="tm-status">No service matches {serviceId}.</p>
        </header>
        <p className="tm-note"><Link className="tm-link" to="/services">Return to services</Link></p>
      </div>
    )
  }

  const metrics = serviceMetrics(service, environment, preset)
  const incidents = incidentsInRange(environment, range).filter((incident) => incident.relatedServiceIds.includes(service.id))
  const deploys = deploysInRange(environment, range).filter((deploy) => deploy.serviceId === service.id)

  return (
    <div className="tm-page">
      <header className="tm-page-head">
        <h1 className="tm-mono">{service.id}</h1>
        <p className="tm-status"><StatusMark value={metrics.state} /> · {formatPercent(metrics.errorRate)} errors · p95 {formatMs(metrics.p95)}</p>
      </header>
      <section className="tm-panel">
        <div className="tm-panel-head">
          <h2>Open overlap</h2>
        </div>
        {incidents.length === 0 ? <p className="tm-note">No incidents for this service overlap the selected range.</p> : (
          <ul className="tm-note">
            {incidents.map((incident) => (
              <li key={incident.id}>
                <Link className="tm-link" to={`/incidents/${incident.id}`}>{incident.id}</Link>
                {' '}{incident.title}
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className="tm-panel">
        <div className="tm-panel-head">
          <h2>Deploys in range</h2>
        </div>
        {deploys.length === 0 ? <p className="tm-note">No deploys for this service in the selected range.</p> : (
          <ul className="tm-note">
            {deploys.map((deploy) => (
              <li key={deploy.id} className="tm-mono">{deploy.version} · {formatStamp(deploy.deployedAt)}</li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
