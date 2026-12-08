import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext.jsx'
import { getMyParcels, patch } from '../utils/api.jsx'
import { useNavigate } from 'react-router-dom'
import ParcelCard from '../components/ParcelCard.jsx'

export default function MyParcelsPage() {
  const [parcels, setParcels] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const { token, logout } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    let cancelled = false // flag to prevent stale state updates

    async function fetchParcels() {
      try {
        const data = await getMyParcels(token)
        if (!cancelled) {
          if (data.success && Array.isArray(data.data)) {
            setParcels(data.data)
            setError('')
          } else if (data.message) {
            setError(data.message)
          } else {
            setError('Unable to load your parcels. Please try again.')
          }
        }
      } catch (err) {
        if (!cancelled) {
          // 401 unauthenticated → log out and redirect to /
          if (err.status === 401) {
            logout()
            navigate('/')
          } else {
            setError('Unable to load your parcels. Please try again.')
          }
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    fetchParcels()

    // Cleanup: prevent state updates after component unmount
    return () => {
      cancelled = true
    }
  }, [token, logout]) // re-fetch if token changes

  // Handle Cancel Parcel
  // Calls PATCH /api/v1/parcels/:id/cancel
  // Updates only that parcel in state without refetching.
  function handleCancel(trackingId, mongoId) {
    // Find the parcel index
    const index = parcels.findIndex((p) => p.trackingId === trackingId)
    if (index === -1) return

    // Show loading state while submitting
    setLoading(true)

    patch(`/api/v1/parcels/${mongoId}/cancel`, {}, token)
      .then((data) => {
        if (data.success && data.data) {
          // Update only that parcel in state with the updated version
          const updated = data.data
          setParcels((prev) =>
            prev.map((p) => (p.trackingId === trackingId ? updated : p))
          )
        } else {
          alert(data.message || 'Cancellation failed.')
        }
      })
      .catch((err) => {
        if (err.status === 401) {
          logout()
          navigate('/')
        }
        alert(err.message || 'Failed to cancel parcel.')
      })
      .finally(() => {
        setLoading(false)
      })
  }

  // Status filter value (kept in state for potential future use,
  // but per requirements we keep original array and derive filtered
  // during rendering - here we just render all parcels)
  const [statusFilter, setStatusFilter] = useState('All')

  if (loading) {
    return (
      <section className="login-layout">
        <div className="login-card">
          <p className="muted">Loading your parcels...</p>
        </div>
      </section>
    )
  }

  if (error) {
    return (
      <section className="login-layout">
        <div className="login-card">
          <p className="notice notice-error" role="alert">
            {error}
          </p>
        </div>
      </section>
    )
  }

  // Derived filtered array based on the dropdown selection
  const filteredParcels = parcels.filter((p) => {
    if (statusFilter === 'All') return true
    return p.status === statusFilter
  })

  return (
    <section className="login-layout">
      <div className="login-card">
        <h2>My Parcels</h2>

        {/* Status Filter Dropdown */}
        <div className="form-field" style="margin-bottom: 1.5rem">
          <label htmlFor="statusFilter">Filter by status</label>
          <select
            id="statusFilter"
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All</option>
            <option value="booked">booked</option>
            <option value="in-transit">in-transit</option>
            <option value="out-for-delivery">out-for-delivery</option>
            <option value="delivered">delivered</option>
            <option value="cancelled">cancelled</option>
          </select>
        </div>

        <div className="parcel-grid">
          {filteredParcels.map((parcel) => (
            <ParcelCard
              key={parcel.trackingId}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              onCancel={() => handleCancel(parcel.trackingId, parcel._id)}
            />
          ))}
        </div>
      </div>
    </section>
  )
}