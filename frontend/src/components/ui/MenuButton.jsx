import { useEffect, useId, useRef, useState } from 'react'

export function MenuButton({ label, valueLabel, options, value, onChange }) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const rootRef = useRef(null)
  const buttonRef = useRef(null)
  const optionRefs = useRef([])
  const listId = useId()

  function close(restoreFocus) {
    setOpen(false)
    if (restoreFocus) buttonRef.current?.focus()
  }

  useEffect(() => {
    if (!open) return undefined
    const selected = Math.max(0, options.findIndex((option) => option.id === value))
    setActive(selected)
    const frame = requestAnimationFrame(() => optionRefs.current[selected]?.focus())

    function onPointerDown(event) {
      if (!rootRef.current?.contains(event.target)) close(false)
    }

    document.addEventListener('pointerdown', onPointerDown)
    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('pointerdown', onPointerDown)
    }
  }, [open])

  function commit(index) {
    const option = options[index]
    if (!option) return
    onChange(option.id)
    close(true)
  }

  function move(index) {
    setActive(index)
    optionRefs.current[index]?.focus()
  }

  function onButtonKeyDown(event) {
    if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      setOpen(true)
    }
  }

  function onListKeyDown(event) {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      move((active + 1) % options.length)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      move((active - 1 + options.length) % options.length)
    } else if (event.key === 'Home') {
      event.preventDefault()
      move(0)
    } else if (event.key === 'End') {
      event.preventDefault()
      move(options.length - 1)
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      commit(active)
    } else if (event.key === 'Escape') {
      event.preventDefault()
      close(true)
    }
  }

  return (
    <div className="tm-menu" ref={rootRef}>
      <button
        ref={buttonRef}
        type="button"
        className="tm-control"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((current) => !current)}
        onKeyDown={onButtonKeyDown}
      >
        {valueLabel}
      </button>
      {open ? (
        <div
          id={listId}
          role="listbox"
          aria-label={label}
          className="tm-menu-panel"
          onKeyDown={onListKeyDown}
        >
          {options.map((option, index) => (
            <button
              key={option.id}
              ref={(node) => { optionRefs.current[index] = node }}
              type="button"
              role="option"
              aria-selected={option.id === value}
              className={index === active ? 'tm-menu-option is-active' : 'tm-menu-option'}
              onMouseEnter={() => setActive(index)}
              onClick={() => commit(index)}
            >
              {option.label}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  )
}
