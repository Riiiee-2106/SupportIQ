import { Menu } from 'lucide-react'
import { ENVIRONMENTS, WORKSPACE } from '../../data/clock.js'
import { useWorkspace } from '../../app/WorkspaceContext.jsx'
import { PRESETS } from '../../lib/timeRange.js'
import { MenuButton } from '../ui/MenuButton.jsx'

export function TopBar({ navOpen, onToggleNav }) {
  const { environment, setEnvironment, preset, setPreset, range, setCommandOpen, commandOpen } = useWorkspace()
  const environmentLabel = ENVIRONMENTS.find((item) => item.id === environment)?.label ?? 'Production'
  const rangeOptions = preset === 'custom'
    ? [{ id: 'custom', label: range.label }, ...PRESETS.map((item) => ({ id: item.id, label: item.label }))]
    : PRESETS.map((item) => ({ id: item.id, label: item.label }))

  return (
    <header className="tm-top">
      <button
        type="button"
        className="tm-nav-toggle"
        aria-label={navOpen ? 'Close sections' : 'Open sections'}
        aria-expanded={navOpen}
        aria-controls="primary-nav"
        onClick={onToggleNav}
      >
        <Menu size={16} strokeWidth={1.5} aria-hidden="true" />
      </button>
      <MenuButton
        label="Environment"
        valueLabel={environmentLabel}
        options={ENVIRONMENTS}
        value={environment}
        onChange={setEnvironment}
      />
      <MenuButton
        label="Time range"
        valueLabel={range.label}
        options={rangeOptions}
        value={preset}
        onChange={(id) => {
          if (id !== 'custom') setPreset(id)
        }}
      />
      <button
        type="button"
        className="tm-command"
        aria-expanded={commandOpen}
        onClick={() => setCommandOpen(true)}
      >
        <span className="tm-command-label">Jump to incident, service, or page</span>
        <span className="tm-kbd">Ctrl K</span>
      </button>
      <div className="tm-oncall">On call <b>{WORKSPACE.onCall[environment]}</b></div>
    </header>
  )
}
