import { formatRate, formatStamp } from '../../lib/format.js'

export function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length || typeof label !== 'number') return null
  return (
    <div className="tm-tooltip">
      <div className="tm-mono">{formatStamp(label)}</div>
      {payload.filter((item) => item.value != null).map((item) => (
        <div key={item.dataKey} className="tm-tooltip-row">
          <span className="tm-swatch" style={{ '--swatch': item.color, background: item.color }} />
          <span>{item.name}</span>
          <span className="tm-mono">{formatRate(item.value)} /min</span>
        </div>
      ))}
    </div>
  )
}
