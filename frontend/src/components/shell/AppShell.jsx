import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { useWorkspace } from '../../app/WorkspaceContext.jsx'
import { CommandMenu } from './CommandMenu.jsx'
import { SideNav } from './SideNav.jsx'
import { TopBar } from './TopBar.jsx'

export function AppShell() {
  const [navOpen, setNavOpen] = useState(false)
  const location = useLocation()
  const { setCommandOpen } = useWorkspace()

  useEffect(() => {
    setNavOpen(false)
  }, [location.pathname])

  useEffect(() => {
    function onKeyDown(event) {
      const key = event.key.toLowerCase()
      if ((event.metaKey || event.ctrlKey) && key === 'k') {
        event.preventDefault()
        setCommandOpen(true)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [setCommandOpen])

  return (
    <div className={navOpen ? 'tm-shell tm-shell--nav' : 'tm-shell'}>
      <a className="tm-skip" href="#content">Skip to content</a>
      <SideNav />
      <TopBar navOpen={navOpen} onToggleNav={() => setNavOpen((open) => !open)} />
      <main id="content" className="tm-main">
        <Outlet />
      </main>
      <CommandMenu />
    </div>
  )
}
