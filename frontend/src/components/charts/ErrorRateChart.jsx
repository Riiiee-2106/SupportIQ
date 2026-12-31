import { useRef, useState } from 'react'
import { CartesianGrid, Line, LineChart, ReferenceArea, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatAxis, formatRate, formatStamp } from '../../lib/format.js'
import { ChartTooltip } from './ChartTooltip.jsx'

const SERIES = [
  { key: 'payments', name: 'payments-gateway', color: '#3ebeb0' },
  { key: 'checkout', name: 'checkout-api', color: '#8aa4c0' },
]

export function ErrorRateChart({ points, span, step, deploys, inspectAt, onInspect, onZoom }) {
  const [hidden, setHidden] = useState({ payments: false, checkout: false })
  const [drag, setDrag] = useState(null)
  const dragRef = useRef(null)
  const index = Math.max(0, points.findIndex((point) => point.t === inspectAt))
  const selected = points[index] ?? points[0]

  function beginDrag(state) {
    if (typeof state?.activeLabel !== 'number') return
    dragRef.current = { start: state.activeLabel, end: state.activeLabel }
    setDrag(dragRef.current)
    function onMouseUp() {
      window.removeEventListener('mouseup', onMouseUp)
      const current = dragRef.current
      dragRef.current = null
      setDrag(null)
      if (!current) return
      if (Math.abs(current.end - current.start) < step) {
        onInspect(current.start)
        return
      }
      onZoom(Math.min(current.start, current.end), Math.max(current.start, current.end))
    }
    window.addEventListener('mouseup', onMouseUp)
  }

  function moveDrag(state) {
    if (!dragRef.current || typeof state?.activeLabel !== 'number') return
    dragRef.current = { start: dragRef.current.start, end: state.activeLabel }
    setDrag({ ...dragRef.current })
  }

  const visible = SERIES.filter((series) => !hidden[series.key])
  const peak = visible.reduce((best, series) => {
    const local = points.reduce((max, point) => Math.max(max, point[series.key]), 0)
    return Math.max(best, local)
  }, 0)

  return (
    <section className="tm-panel" aria-labelledby="error-rate-title">
      <div className="tm-panel-head">
        <h2 id="error-rate-title">Error rate</h2>
        <span className="tm-meta">{visible.length ? `Peak ${formatRate(peak)} /min` : 'Series hidden'}</span>
      </div>
      <div className="tm-chart-tools">
        {SERIES.map((series) => (
          <button
            key={series.key}
            type="button"
            className="tm-series"
            aria-pressed={!hidden[series.key]}
            onClick={() => setHidden((current) => ({ ...current, [series.key]: !current[series.key] }))}
          >
            <span className="tm-swatch" style={{ '--swatch': series.color, background: hidden[series.key] ? undefined : series.color }} />
            {series.name}
          </button>
        ))}
        <span className="tm-meta">errors / min</span>
      </div>
      <div className="tm-chart">
        {points.length > 1 ? (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={points}
              onMouseDown={beginDrag}
              onMouseMove={moveDrag}
            >
              <CartesianGrid vertical={false} stroke="#2a3138" />
              <XAxis
                dataKey="t"
                type="number"
                scale="time"
                domain={['dataMin', 'dataMax']}
                tickFormatter={(value) => formatAxis(value, span)}
                stroke="#3c4650"
                tick={{ fill: '#7e8b97', fontSize: 11, fontFamily: 'IBM Plex Mono, monospace' }}
                tickLine={false}
                axisLine={{ stroke: '#2a3138' }}
                minTickGap={32}
              />
              <YAxis
                width={40}
                domain={[0, 'auto']}
                allowDecimals={false}
                stroke="#3c4650"
                tick={{ fill: '#7e8b97', fontSize: 11, fontFamily: 'IBM Plex Mono, monospace' }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip content={<ChartTooltip />} cursor={{ stroke: '#3ebeb0', strokeWidth: 1 }} />
              {deploys.map((deploy) => (
                <ReferenceLine
                  key={deploy.id}
                  x={deploy.deployedAt}
                  stroke="#8aa4c0"
                  strokeDasharray="3 3"
                  label={{ value: deploy.version, fill: '#8aa4c0', fontSize: 11, position: 'insideTopLeft' }}
                />
              ))}
              {typeof inspectAt === 'number' ? (
                <ReferenceLine x={inspectAt} stroke="#3ebeb0" strokeOpacity={0.8} />
              ) : null}
              {drag ? (
                <ReferenceArea x1={drag.start} x2={drag.end} fill="rgba(62, 190, 176, 0.12)" strokeOpacity={0} />
              ) : null}
              {SERIES.map((series) => (
                <Line
                  key={series.key}
                  type="monotone"
                  dataKey={series.key}
                  name={series.name}
                  stroke={series.color}
                  strokeWidth={1.5}
                  dot={false}
                  hide={hidden[series.key]}
                  isAnimationActive={false}
                  activeDot={{ r: 3, strokeWidth: 0 }}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <p className="tm-note">Not enough points in this range to draw the error rate.</p>
        )}
      </div>
      <div className="tm-chart-foot">
        <label className="tm-sr" htmlFor="error-rate-scrub">Inspect error rate time</label>
        <input
          id="error-rate-scrub"
          className="tm-scrub"
          type="range"
          min={0}
          max={Math.max(0, points.length - 1)}
          value={Math.min(index, Math.max(0, points.length - 1))}
          disabled={points.length === 0}
          aria-valuetext={selected ? formatStamp(selected.t) : 'No points'}
          onChange={(event) => onInspect(points[Number(event.target.value)].t)}
        />
        <p className="tm-meta tm-chart-readout">
          {selected ? (
            <>
              <span>Inspecting {formatStamp(selected.t)}</span>
              <span>payments-gateway {formatRate(selected.payments)} /min</span>
              <span>checkout-api {formatRate(selected.checkout)} /min</span>
            </>
          ) : <span>No samples in this range.</span>}
          <span>Drag across the plot to narrow the range.</span>
        </p>
      </div>
    </section>
  )
}
