import { createContext, useContext, useMemo, useState } from 'react'
import { ENVIRONMENTS, REFERENCE_TIME } from '../data/clock.js'
import { formatRange } from '../lib/format.js'
import { rangeFromPreset } from '../lib/timeRange.js'

const WorkspaceContext = createContext(null)

export function WorkspaceProvider({ children }) {
  const [environment, setEnvironment] = useState('production')
  const [preset, setPresetState] = useState('1h')
  const [custom, setCustom] = useState(null)
  const [commandOpen, setCommandOpen] = useState(false)

  const range = useMemo(() => {
    if (preset === 'custom' && custom) {
      return {
        start: custom.start,
        end: custom.end,
        preset: 'custom',
        label: formatRange(custom.start, custom.end),
      }
    }
    return rangeFromPreset(preset, REFERENCE_TIME)
  }, [preset, custom])

  const value = useMemo(() => ({
    environment,
    environments: ENVIRONMENTS,
    setEnvironment,
    preset,
    setPreset: (nextPreset) => {
      setPresetState(nextPreset)
      setCustom(null)
    },
    range,
    referenceTime: REFERENCE_TIME,
    setCustomRange: (start, end) => {
      const minSpan = 5 * 60 * 1000
      let nextStart = start
      let nextEnd = end
      if (nextEnd - nextStart < minSpan) {
        const middle = (nextStart + nextEnd) / 2
        nextStart = middle - minSpan / 2
        nextEnd = middle + minSpan / 2
      }
      nextEnd = Math.min(nextEnd, REFERENCE_TIME)
      nextStart = Math.min(nextStart, nextEnd - minSpan)
      setCustom({ start: nextStart, end: nextEnd })
      setPresetState('custom')
    },
    commandOpen,
    setCommandOpen,
  }), [environment, preset, range, commandOpen])

  return (
    <WorkspaceContext.Provider value={value}>
      {children}
    </WorkspaceContext.Provider>
  )
}

export function useWorkspace() {
  const value = useContext(WorkspaceContext)
  if (!value) {
    throw new Error('useWorkspace must be used inside WorkspaceProvider')
  }
  return value
}
