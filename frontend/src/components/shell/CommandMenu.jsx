import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { Search, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useWorkspace } from '../../app/WorkspaceContext.jsx'
import { NAV } from '../../app/nav.jsx'
import { INCIDENTS } from '../../data/incidents.js'
import { SERVICES } from '../../data/services.js'

export function CommandMenu() {
  const { commandOpen, setCommandOpen, environment } = useWorkspace()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const inputRef = useRef(null)
  const optionRefs = useRef([])
  const listId = useId()
  const titleId = useId()

  const items = useMemo(() => {
    const pages = NAV.map((item) => ({
      id: `page-${item.to}`,
      group: 'Go to',
      label: item.label,
      hint: 'Page',
      to: item.to,
      keywords: item.label,
    }))
    const incidents = INCIDENTS.filter((incident) => incident.environment === environment).map((incident) => ({
      id: incident.id,
      group: 'Incidents',
      label: incident.title,
      hint: incident.id,
      to: `/incidents/${incident.id}`,
      keywords: `${incident.id} ${incident.serviceId} ${incident.title}`,
    }))
    const services = SERVICES.map((service) => ({
      id: service.id,
      group: 'Services',
      label: service.id,
      hint: 'Service',
      to: `/services/${service.id}`,
      keywords: service.id,
    }))
    return [...pages, ...incidents, ...services]
  }, [environment])

  const results = useMemo(() => {
    const needle = query.trim().toLowerCase()
    if (!needle) return items
    return items.filter((item) => `${item.label} ${item.keywords}`.toLowerCase().includes(needle))
  }, [items, query])

  useEffect(() => {
    if (!commandOpen) return undefined
    setQuery('')
    setActive(0)
    inputRef.current?.focus()
    function onKeyDown(event) {
      if (event.key === 'Escape') {
        event.preventDefault()
        setCommandOpen(false)
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [commandOpen, setCommandOpen])

  useEffect(() => {
    setActive(0)
  }, [query])

  if (!commandOpen) return null

  function choose(index) {
    const item = results[index]
    if (!item) return
    setCommandOpen(false)
    navigate(item.to)
  }

  function onInputKeyDown(event) {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      const next = results.length ? (active + 1) % results.length : 0
      setActive(next)
      optionRefs.current[next]?.scrollIntoView({ block: 'nearest' })
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      const next = results.length ? (active - 1 + results.length) % results.length : 0
      setActive(next)
      optionRefs.current[next]?.scrollIntoView({ block: 'nearest' })
    } else if (event.key === 'Enter') {
      event.preventDefault()
      choose(active)
    }
  }

  let lastGroup = ''

  return (
    <div className="tm-scrim" onMouseDown={() => setCommandOpen(false)}>
      <div
        className="tm-command-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onMouseDown={(event) => event.stopPropagation()}
        onKeyDown={(event) => {
          if (event.key !== 'Tab') return
          const focusable = event.currentTarget.querySelectorAll('input, button')
          const first = focusable[0]
          const last = focusable[focusable.length - 1]
          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault()
            last.focus()
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault()
            first.focus()
          }
        }}
      >
        <div className="tm-command-head">
          <Search size={16} strokeWidth={1.5} aria-hidden="true" />
          <label id={titleId} className="tm-sr" htmlFor="command-query">Jump to a page, incident, or service</label>
          <input
            id="command-query"
            ref={inputRef}
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-activedescendant={results[active] ? `command-${results[active].id}` : undefined}
            placeholder="Jump to a page, incident, or service"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={onInputKeyDown}
          />
          <button type="button" className="tm-icon-button" aria-label="Close jump menu" onClick={() => setCommandOpen(false)}>
            <X size={16} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>
        <div id={listId} role="listbox" aria-label="Jump results" className="tm-command-list">
          {results.length === 0 ? (
            <p className="tm-note">No matches for “{query.trim()}”.</p>
          ) : results.map((item, index) => {
            const showGroup = item.group !== lastGroup
            lastGroup = item.group
            return (
              <div key={item.id}>
                {showGroup ? <div className="tm-command-group">{item.group}</div> : null}
                <button
                  id={`command-${item.id}`}
                  ref={(node) => { optionRefs.current[index] = node }}
                  type="button"
                  role="option"
                  aria-selected={index === active}
                  className={index === active ? 'tm-command-option is-active' : 'tm-command-option'}
                  onMouseEnter={() => setActive(index)}
                  onClick={() => choose(index)}
                >
                  <span className="tm-ellipsis">{item.label}</span>
                  <small>{item.hint}</small>
                </button>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
