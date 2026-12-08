import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

// Keeping the links in one array avoids repeating the same JSX four times.
const NAV_LINKS = [
  { to: '/', label: 'Login' },
  { to: '/book', label: 'Book Parcel' },
  { to: '/my-parcels', label: 'My Parcels' },
  { to: '/agent', label: 'Agent Panel' },
]

export default function NavBar() {
  const { customer, token, role, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/')
  }

  const displayName = customer?.name || customer?.email || 'Signed in'

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand" aria-label="SwiftParcel home">
          <span className="brand-mark" aria-hidden="true">
            SP
          </span>
          <span className="brand-text">
            SwiftParcel
            <small>Courier Booking &amp; Tracking</small>
          </span>
        </Link>

        <nav className="nav-links" aria-label="Main navigation">
          {NAV_LINKS.map((link) => (
            // Link is used instead of <a> so navigation stays inside React
            // Router and the page does not do a full browser reload.
            <Link key={link.to} to={link.to} className="nav-link">
              {link.label}
            </Link>
          ))}
        </nav>

        {token && (
          <div className="nav-session">
            <span className="nav-user">
              {displayName}
              {role && <small>{role}</small>}
            </span>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={handleLogout}
            >
              Logout
            </button>
          </div>
        )}
      </div>
    </header>
  )
}
