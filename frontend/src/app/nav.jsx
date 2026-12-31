import { Activity, ScrollText, Server, TriangleAlert, Workflow } from 'lucide-react'

export const NAV = [
  { to: '/', label: 'Overview', icon: Activity, end: true },
  { to: '/logs', label: 'Logs', icon: ScrollText },
  { to: '/incidents', label: 'Incidents', icon: TriangleAlert, count: true },
  { to: '/analysis', label: 'Analysis', icon: Workflow },
  { to: '/services', label: 'Services', icon: Server },
]
