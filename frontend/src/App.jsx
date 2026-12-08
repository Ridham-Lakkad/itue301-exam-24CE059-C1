import { Navigate, Route, Routes } from 'react-router-dom'
import NavBar from './components/NavBar.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import AgentPanel from './pages/AgentPanel.jsx'
import BookParcelPage from './pages/BookParcelPage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import MyParcelsPage from './pages/MyParcelsPage.jsx'
import RegisterPage from './pages/RegisterPage.jsx'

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
                <AgentPanel />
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
