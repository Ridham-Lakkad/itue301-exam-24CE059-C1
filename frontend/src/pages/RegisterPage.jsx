import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { post } from '../utils/api.jsx'

export default function RegisterPage() {
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  })

  const [errors, setErrors] = useState({})
  const [notice, setNotice] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const navigate = useNavigate()
  const { login } = useAuth()

  function handleChange(event) {
    const { name, value } = event.target

    setForm((previous) => ({ ...previous, [name]: value }))
    setErrors((previous) => ({ ...previous, [name]: '' }))
    setNotice('')
  }

  function handleSubmit(event) {
    event.preventDefault()

    const nextErrors = {}

    // Full name validation
    if (!form.fullName.trim()) {
      nextErrors.fullName = 'Full name is required.'
    }

    // Email validation
    if (!form.email.trim()) {
      nextErrors.email = 'Email is required.'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = 'Enter a valid email address.'
    }

    // Phone number validation (basic: digits only, 10-15 digits)
    const phoneValue = form.phone.trim()
    if (!phoneValue) {
      nextErrors.phone = 'Phone number is required.'
    } else if (!/^\d{10,15}$/.test(phoneValue)) {
      nextErrors.phone = 'Phone number must be 10-15 digits.'
    }

    // Password validation
    if (!form.password) {
      nextErrors.password = 'Password is required.'
    } else if (form.password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.'
    }

    // Confirm password match
    if (!form.confirmPassword) {
      nextErrors.confirmPassword = 'Confirm password is required.'
    } else if (form.confirmPassword !== form.password) {
      nextErrors.confirmPassword = 'Passwords do not match.'
    }

    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      setNotice('')
      return
    }

    // Prepare body: never send role supplied by public user
    // Backend will always assign role: "customer"
    const body = {
      name: form.fullName,
      email: form.email,
      phone: form.phone,
      password: form.password,
    }

    setIsSubmitting(true)
    setNotice('')

    // Call the API
    post('/api/v1/auth/register', body)
      .then((data) => {
        if (data.success && data.data) {
          // Note: registration API may or may not return a token.
          // If it does, log in; otherwise just navigate to login.
          if (data.data.token) {
            login({
              customer: data.data.customer,
              token: data.data.token,
              role: data.data.role,
            })
          }
          navigate('/login')
        } else {
          // Show actual error message from API
          setNotice(data.message || 'Registration failed. Please try again.')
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
    <section className="login-layout" aria-labelledby="register-heading">
      <div className="login-intro">
        <p className="eyebrow">SwiftParcel</p>
        <h1 id="register-heading">Create an account</h1>
        <p className="lead">
          Join thousands of customers and agents who trust SwiftParcel for their
          courier bookings.
        </p>
      </div>

      <div className="login-card">
        <p className="eyebrow">Welcome</p>
        <h2>Sign up for an account</h2>
        <p className="muted">
          Create a free account in minutes. You'll be able to book parcels, track
          deliveries, and manage your profile.
        </p>

        <form className="form-stack" onSubmit={handleSubmit} noValidate>
          <div className="form-field">
            <label htmlFor="fullName">Full name</label>
            <input
              id="fullName"
              name="fullName"
              type="text"
              autoComplete="name"
              placeholder="John Doe"
              value={form.fullName}
              onChange={handleChange}
              aria-invalid={Boolean(errors.fullName)}
              aria-describedby={errors.fullName ? 'fullName-error' : undefined}
            />
            {errors.fullName && (
              <span id="fullName-error" className="field-error" role="alert">
                {errors.fullName}
              </span>
            )}
          </div>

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
            <label htmlFor="phone">Phone number</label>
            <input
              id="phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              placeholder="+91 98765 43210"
              value={form.phone}
              onChange={handleChange}
              aria-invalid={Boolean(errors.phone)}
              aria-describedby={errors.phone ? 'phone-error' : undefined}
            />
            {errors.phone && (
              <span id="phone-error" className="field-error" role="alert">
                {errors.phone}
              </span>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="new-password"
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

          <div className="form-field">
            <label htmlFor="confirmPassword">Confirm password</label>
            <input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              autoComplete="confirm-password"
              placeholder="Confirm your password"
              value={form.confirmPassword}
              onChange={handleChange}
              aria-invalid={Boolean(errors.confirmPassword)}
              aria-describedby={errors.confirmPassword ? 'confirmPassword-error' : undefined}
            />
            {errors.confirmPassword && (
              <span id="confirmPassword-error" className="field-error" role="alert">
                {errors.confirmPassword}
              </span>
            )}
          </div>

          {notice && (
            <p className="notice notice-info" role="status">
              {notice}
            </p>
          )}

          <button type="submit" className="btn btn-primary btn-block" disabled={isSubmitting}>
            {isSubmitting ? 'Registering...' : 'Register'}
          </button>
        </form>

        <p className="login-note">
          This form validates locally. No data is sent anywhere until the backend is
          connected.
        </p>

        <div className="login-actions">
          <Link to="/login" className="login-link">
            Already have an account? Sign in
          </Link>
        </div>
      </div>
    </section>
  )
}