const MARKS = {
  nominal: { label: 'Nominal', tone: 'nominal', shape: 'disc' },
  degraded: { label: 'Degraded', tone: 'degraded', shape: 'triangle' },
  critical: { label: 'Critical', tone: 'critical', shape: 'square' },
  high: { label: 'High', tone: 'degraded', shape: 'triangle' },
  medium: { label: 'Medium', tone: 'info', shape: 'disc' },
  low: { label: 'Low', tone: 'faint', shape: 'disc' },
  investigating: { label: 'Investigating', tone: 'critical', shape: 'square' },
  identified: { label: 'Identified', tone: 'degraded', shape: 'triangle' },
  monitoring: { label: 'Monitoring', tone: 'info', shape: 'disc' },
  resolved: { label: 'Resolved', tone: 'nominal', shape: 'disc' },
}

function Mark({ shape }) {
  if (shape === 'square') {
    return (
      <svg width="8" height="8" viewBox="0 0 8 8" aria-hidden="true">
        <rect x="0.5" y="0.5" width="7" height="7" fill="currentColor" />
      </svg>
    )
  }
  if (shape === 'triangle') {
    return (
      <svg width="8" height="8" viewBox="0 0 8 8" aria-hidden="true">
        <path d="M4 0.8 L7.4 7.2 H0.6 Z" fill="currentColor" />
      </svg>
    )
  }
  return (
    <svg width="8" height="8" viewBox="0 0 8 8" aria-hidden="true">
      <circle cx="4" cy="4" r="3" fill="currentColor" />
    </svg>
  )
}

export function StatusMark({ value }) {
  const mark = MARKS[value] ?? MARKS.nominal
  return (
    <span className={`tm-mark tm-tone-${mark.tone}`}>
      <Mark shape={mark.shape} />
      {mark.label}
    </span>
  )
}
