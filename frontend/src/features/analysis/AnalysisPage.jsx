import { useEffect } from 'react'
import { useWorkspace } from '../../app/WorkspaceContext.jsx'

export function AnalysisPage() {
  const { range } = useWorkspace()
  useEffect(() => {
    document.title = 'Analysis · TraceMind'
  }, [])
  return (
    <div className="tm-page">
      <header className="tm-page-head">
        <h1>Analysis</h1>
        <p className="tm-status">{range.label}</p>
      </header>
      <section className="tm-panel">
        <p className="tm-note">Hypothesis records, evidence, and confidence are not on this screen yet. INC-1847 is the case they will attach to.</p>
      </section>
    </div>
  )
}
