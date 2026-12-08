import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext.jsx'
import { useNavigate } from 'react-router-dom'
import { getHubs, bookParcel } from '../utils/api.jsx'
import { formatCurrency } from '../utils/formatCurrency.jsx'
import ParcelCard from '../components/ParcelCard.jsx'

export default function BookParcelPage() {
  const [form, setForm] = useState({
    originHubId: '',
    destinationCity: '',
    weightKg: '',
    serviceType: 'standard',
  })

  const [errors, setErrors] = useState({})
  const [notice, setNotice] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const { token } = useAuth()
  const navigate = useNavigate()

  // Fetch available hubs from API
  const [hubs, setHubs] = useState([])
  const [hubsLoading, setHubsLoading] = useState(true)

  useEffect(() => {
    async function loadHubs() {
      try {
        const data = await getHubs()
        if (data.success && Array.isArray(data.data)) {
          setHubs(data.data)
        }
      } catch (err) {
        // Non-critical: hubs failure doesn't block the form entirely
        console.error('Failed to load hubs', err)
      } finally {
        setHubsLoading(false)
      }
    }
    loadHubs()
  }, [])

  function handleChange(event) {
    const { name, value } = event.target

    setForm((previous) => ({ ...previous, [name]: value }))
    setErrors((previous) => ({ ...previous, [name]: '' }))
    setNotice('')
  }

  function handleSubmit(event) {
    event.preventDefault()

    const nextErrors = {}

    // Validate originHubId (must be selected)
    if (!form.originHubId) {
      nextErrors.originHubId = 'Origin hub is required.'
    }

    // Validate destination city
    if (!form.destinationCity.trim()) {
      nextErrors.destinationCity = 'Destination city is required.'
    }

    // Validate weight
    if (!form.weightKg) {
      nextErrors.weightKg = 'Weight is required.'
    } else if (isNaN(Number(form.weightKg)) || Number(form.weightKg) <= 0) {
      nextErrors.weightKg = 'Weight must be a positive number.'
    }

    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      setNotice('')
      return
    }

    setIsSubmitting(true)
    setNotice('')

    // Prepare body - do NOT include charge (backend calculates it)
    const body = {
      originHubId: form.originHubId,
      destinationCity: form.destinationCity,
      weightKg: Number(form.weightKg),
      serviceType: form.serviceType,
    }

    // Send API call with Bearer token
    bookParcel(body, token)
      .then((data) => {
        if (data.success && data.data) {
          // Show tracking ID returned by server
          setNotice(
            `Parcel booked successfully! Tracking ID: ${data.data.trackingId}`
          )
          // Reset form after a delay, or navigate
          // For now, just show notice
        } else {
          setNotice(data.message || 'Booking failed. Please try again.')
        }
      })
      .catch((err) => {
        // 401 unauthenticated - redirect to login
        if (err.status === 401) {
          // We need to access logout - but useAuth is in the component
          // For now, show error and let user login
          setNotice('Session expired. Please log in again.')
        } else {
          setNotice(err.message || 'Booking failed. Please try again.')
        }
      })
      .finally(() => {
        setIsSubmitting(false)
      })
  }

  function handleWeightChange(event) {
    const value = event.target.value
    // Allow only numbers and one decimal point
    const numeric = value.replace(/[^0-9.]/g, '').replace(
      /(^\.|\.$)/g,
      '',
    )
    setForm((prev) => ({ ...prev, weightKg: numeric || '' }))
  }

  return (
    <section className="login-layout">
      <div className="login-card">
        <h2>Book a Parcel</h2>

        {/* Hubs Dropdown */}
        <div className="form-field" style="margin-bottom: 1.5rem">
          <label htmlFor="originHubId">Origin Hub</label>
          {hubsLoading
            ? '<p className="muted">Loading hubs...</p>'
            : form.originHubId
            ? null
            : (
              <select
                id="originHubId"
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, originHubId: e.target.value }))
                }
                style={{
                  width: '100%',
                  minHeight: 44,
                  padding: '0.68rem 0.8rem',
                  color: '#1e293b',
                  background: '#ffffff',
                  border: '1px solid #cbd5e1',
                  borderRadius: 10,
                }}
              >
                <option value="">Select origin hub</option>
                {hubs.map((hub) => (
                  <option key={hub._id} value={hub._id}>
                    {hub.name} {hub.city || ''}
                      .trim()
                      .slice(0, 30)
                  </option>
                ))}
              </select>
            )}
        </div>

        <div className="form-grid">
          <div className="form-field">
            <label htmlFor="destinationCity">Destination City</label>
            <input
              id="destinationCity"
              name="destinationCity"
              type="text"
              placeholder="Enter destination city"
              value={form.destinationCity}
              onChange={handleChange}
            />
            {errors.destinationCity && (
              <span className="field-error">{errors.destinationCity}</span>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="weightKg">Weight (kg)</label>
            <input
              id="weightKg"
              name="weightKg"
              type="number"
              placeholder="e.g. 2"
              value={form.weightKg}
              onChange={handleWeightChange}
            />
            {errors.weightKg && (
              <span className="field-error">{errors.weightKg}</span>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="serviceType">Service Type</label>
            <select
              id="serviceType"
              name="serviceType"
              value={form.serviceType}
              onChange={(e) => setForm((prev) => ({ ...prev, serviceType: e.target.value }))}
            >
              <option value="standard">Standard</option>
              <option value="express">Express</option>
            </select>
          </div>
        </div>

        {notice && (
          <p className="notice notice-info" role="status">
            {notice}
          </p>
        )}

        <button type="submit" className="btn btn-primary btn-block" disabled={isSubmitting}>
          {isSubmitting ? 'Booking...' : 'Book Parcel'}
        </button>
      </div>
    </section>
  )
}