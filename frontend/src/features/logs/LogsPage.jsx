import { useEffect } from 'react'
import { useWorkspace } from '../../app/WorkspaceContext.jsx'

export function LogsPage() {
  const { range } = useWorkspace()
  useEffect(() => {
    document.title = 'Logs · TraceMind'
  }, [])
  return (
    <div className="tm-page">
      <header className="tm-page-head">
        <h1>Logs</h1>
        <p className="tm-status">{range.label}</p>
      </header>
      <section className="tm-panel">
        <p className="tm-note">The query bar, volume histogram, and line inspector are not on this screen yet. The shell time range still drives Overview.</p>
      </section>
    </div>
  )
}
