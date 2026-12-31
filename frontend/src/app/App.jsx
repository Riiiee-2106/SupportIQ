import { WorkspaceProvider } from './WorkspaceContext.jsx'
import { AppRoutes } from './routes.jsx'

export function App() {
  return (
    <WorkspaceProvider>
      <AppRoutes />
    </WorkspaceProvider>
  )
}
