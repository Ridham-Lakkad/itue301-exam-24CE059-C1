import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { post } from '../utils/api.jsx'

const INITIAL_FORM = {
  email: '',
  password: '',
}

export default function LoginPage() {
  const [form, setForm] = useState(INITIAL_FORM)
  const [errors, setErrors] = useState({})
  const [notice, setNotice] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const navigate = useNavigate()
  const { login, logout } = useAuth()

  function handleChange(event) {
    const { name, value } = event.target

    setForm((previous) => ({ ...previous, [name]: value }))
    setErrors((previous) => ({ ...previous, [name]: '' }))
    setNotice('')
  }

  function handleSubmit(event) {
    event.preventDefault()

    const nextErrors = {}

    if (!form.email.trim()) {
      nextErrors.email = 'Email is required.'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = 'Enter a valid email address.'
    }

    if (!form.password) {
      nextErrors.password = 'Password is required.'
    }

    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      setNotice('')
      return
    }

    setIsSubmitting(true)
    setNotice('')

    // Call the API
    post('/api/v1/auth/login', {
      email: form.email,
      password: form.password,
    })
      .then((data) => {
        if (data.success && data.data && data.data.token && data.data.customer) {
          // Store auth data via context
          login({
            customer: data.data.customer,
            token: data.data.token,
            role: data.data.role,
          })
          navigate('/my-parcels')
        } else {
          // Show actual error message from API
          setNotice(
            data.message || 'Login failed. Please check your credentials.'
          )
        }
      })
      .catch((err) => {
        // Network error or unsuccessful HTTP response
        setNotice(
          err.message || 'Unable to connect to API. Please try again later.'
        )
      })
      .finally(() => {
        setIsSubmitting(false)
      })
  }

  return (
    <section className="login-layout" aria-labelledby="login-heading">
      <div className="login-intro">
        <p className="eyebrow">SwiftParcel</p>
        <h1 id="login-heading">Courier bookings without the paperwork.</h1>
        <p className="lead">
          Book standard or express parcels, see the price before confirming,
          and follow every delivery from one simple dashboard.
        </p>

        <ul className="feature-list">
          <li>
            <span className="feature-dot" aria-hidden="true" />
            Live delivery charge estimate
          </li>
          <li>
            <span className="feature-dot" aria-hidden="true" />
            Standard and express service options
          </li>
          <li>
            <span className="feature-dot" aria-hidden="true" />
            Parcel tracking for customers and agents
          </li>
        </ul>
      </div>

      <div className="login-card">
        <p className="eyebrow">Welcome back</p>
        <h2>Sign in to your account</h2>
        <p className="muted">
          Use the email address linked to your SwiftParcel account.
        </p>

        <form className="form-stack" onSubmit={handleSubmit} noValidate>
          <div className="form-field">
            <label htmlFor="email">Email address</label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={handleChange}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'email-error' : undefined}
            />
            {errors.email && (
              <span id="email-error" className="field-error" role="alert">
                {errors.email}
              </span>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              placeholder="Enter your password"
              value={form.password}
              onChange={handleChange}
              aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? 'password-error' : undefined}
            />
            {errors.password && (
              <span id="password-error" className="field-error" role="alert">
                {errors.password}
              </span>
            )}
          </div>

          {notice && (
            <p className="notice notice-info" role="status">
              {notice}
            </p>
          )}

          <button type="submit" className="btn btn-primary btn-block" disabled={isSubmitting}>
            {isSubmitting ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <p className="login-note">
          This form validates locally for now. No credentials are sent anywhere
          until the backend is connected.
        </p>

        <p className="login-actions">
          <Link to="/register" className="login-link">
            Create an account
          </Link>
        </p>
      </div>
    </section>
  )
}