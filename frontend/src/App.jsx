import { Navigate, Route, Routes } from 'react-router-dom'
import NavBar from './components/NavBar.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import './index.css'

/**
 * Lazy-loaded AgentPanel.
 * Using React.lazy() so it does NOT participate in the initial main bundle.
 * It will only download when the /agent route is opened.
 */
const AgentPanel = lazy(() => import('./pages/AgentPanel.jsx'))

function App() {
  return (
    <div className="app-shell">
      <NavBar />

      <main className="app-main">
        <Routes>
          {/* Public route */}
          <Route path="/" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Any signed-in user may book a parcel or view their parcels */}
          <Route
            path="/book"
            element={
              <ProtectedRoute>
                <BookParcelPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-parcels"
            element={
              <ProtectedRoute>
                <MyParcelsPage />
              </ProtectedRoute>
            }
          />

          {/* Only users whose role is "agent" may open the agent panel */}
          <Route
            path="/agent"
            element={
              <ProtectedRoute requiredRole="agent">
                <Suspense fallback="Loading agent tools…">
                  <AgentPanel />
                </Suspense>
              </ProtectedRoute>
            }
          />

          {/* Unknown URLs go back to the login page */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <footer className="app-footer">
        <div className="container app-footer-inner">
          <span>SwiftParcel &middot; Courier Booking &amp; Tracking</span>
          <span>Frontend foundation &middot; API integration in the next task</span>
        </div>
      </footer>
    </div>
  )
}

export default App