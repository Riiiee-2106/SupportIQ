import { NavLink } from 'react-router-dom'
import { formatStamp } from '../../lib/format.js'
import { openIncidentCount } from '../../data/incidents.js'
import { WORKSPACE } from '../../data/clock.js'
import { useWorkspace } from '../../app/WorkspaceContext.jsx'
import { NAV } from '../../app/nav.jsx'

export function SideNav() {
  const { environment, referenceTime } = useWorkspace()
  const openCount = openIncidentCount(environment)

  return (
    <nav className="tm-nav" aria-label="Primary" id="primary-nav">
      <div className="tm-brand">
        <strong>{WORKSPACE.product}</strong>
        <span>{WORKSPACE.organization}</span>
      </div>
      <div className="tm-nav-list">
        {NAV.map((item) => {
          const Icon = item.icon
          return (
            <NavLink key={item.to} to={item.to} end={item.end} className="tm-nav-link">
              <Icon size={16} strokeWidth={1.5} aria-hidden="true" />
              <span>{item.label}</span>
              {item.count && openCount > 0 ? <span className="tm-count">{openCount}</span> : null}
            </NavLink>
          )
        })}
      </div>
      <div className="tm-nav-foot">Data clock {formatStamp(referenceTime)}</div>
    </nav>
  )
}
