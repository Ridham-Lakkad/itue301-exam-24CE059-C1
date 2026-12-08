import { useState } from 'react'
import { formatRupees } from '../utils/formatCurrency.js'

const INITIAL_FORM = {
  originHub: '',
  destinationCity: '',
  weightKg: '',
  serviceType: 'standard',
}

const BASE_FARE = 50
const RATE_PER_KG = 20
const EXPRESS_MULTIPLIER = 1.5

export default function BookParcelPage() {
  const [form, setForm] = useState(INITIAL_FORM)
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')

  function handleChange(event) {
    const { name, value } = event.target

    setForm((previous) => ({ ...previous, [name]: value }))
    setErrors((previous) => ({ ...previous, [name]: '' }))
    setMessage('')
  }

  /*
   * The live charge is derived from form state during every render.
   * It is intentionally NOT stored in another useState variable, which
   * would make the estimate get out of sync with the inputs.
   */
  const weightValue = form.weightKg.trim() === '' ? NaN : Number(form.weightKg)
  const isWeightValid = Number.isFinite(weightValue) && weightValue > 0

  const weightCharge = isWeightValid ? RATE_PER_KG * weightValue : 0
  const multiplier = form.serviceType === 'express' ? EXPRESS_MULTIPLIER : 1
  const estimatedCharge = isWeightValid
    ? Math.round((BASE_FARE + weightCharge) * multiplier)
    : 0

  function handleSubmit(event) {
    event.preventDefault()

    const nextErrors = {}

    if (!form.originHub.trim()) {
      nextErrors.originHub = 'Origin hub is required.'
    }

    if (!form.destinationCity.trim()) {
      nextErrors.destinationCity = 'Destination city is required.'
    }

    if (!isWeightValid) {
      nextErrors.weightKg = 'Enter a weight greater than 0 kg.'
    }

    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      setMessage('')
      return
    }

    // Task 2 will send this form to the booking API.
    setMessage(
      'Form is valid. The booking API will be connected in Task 2 before a parcel is saved.',
    )
  }

  return (
    <section className="page" aria-labelledby="book-heading">
      <header className="page-heading">
        <p className="eyebrow">New booking</p>
        <h1 id="book-heading">Book a parcel</h1>
        <p>
          Enter the parcel details below. Your estimated charge updates
          immediately as you change the weight or service type.
        </p>
      </header>

      <div className="booking-layout">
        <form className="form-card" onSubmit={handleSubmit} noValidate>
          <div className="form-grid">
            <div className="form-field">
              <label htmlFor="originHub">Origin hub</label>
              <input
                id="originHub"
                name="originHub"
                type="text"
                placeholder="e.g. Anand Hub"
                value={form.originHub}
                onChange={handleChange}
                aria-invalid={Boolean(errors.originHub)}
                aria-describedby={
                  errors.originHub ? 'originHub-error' : undefined
                }
              />
              {errors.originHub && (
                <span id="originHub-error" className="field-error" role="alert">
                  {errors.originHub}
                </span>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="destinationCity">Destination city</label>
              <input
                id="destinationCity"
                name="destinationCity"
                type="text"
                placeholder="e.g. Surat"
                value={form.destinationCity}
                onChange={handleChange}
                aria-invalid={Boolean(errors.destinationCity)}
                aria-describedby={
                  errors.destinationCity
                    ? 'destinationCity-error'
                    : undefined
                }
              />
              {errors.destinationCity && (
                <span
                  id="destinationCity-error"
                  className="field-error"
                  role="alert"
                >
                  {errors.destinationCity}
                </span>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="weightKg">Weight (kg)</label>
              <input
                id="weightKg"
                name="weightKg"
                type="number"
                min="0.1"
                step="0.1"
                inputMode="decimal"
                placeholder="e.g. 2"
                value={form.weightKg}
                onChange={handleChange}
                aria-invalid={Boolean(errors.weightKg)}
                aria-describedby={
                  errors.weightKg ? 'weightKg-error' : undefined
                }
              />
              {errors.weightKg && (
                <span id="weightKg-error" className="field-error" role="alert">
                  {errors.weightKg}
                </span>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="serviceType">Service type</label>
              <select
                id="serviceType"
                name="serviceType"
                value={form.serviceType}
                onChange={handleChange}
              >
                <option value="standard">Standard</option>
                <option value="express">Express</option>
              </select>
              <span className="field-hint">
                Express service adds 50% to the standard charge.
              </span>
            </div>
          </div>

          {message && (
            <p className="notice notice-success" role="status">
              {message}
            </p>
          )}

          <div className="form-actions">
            <button type="submit" className="btn btn-primary">
              Check booking details
            </button>
            <span className="field-hint">
              No parcel is saved until the API is connected.
            </span>
          </div>
        </form>

        <aside className="charge-card" aria-live="polite">
          <p className="eyebrow">Fare estimate</p>
          <p className="charge-label">Estimated charge</p>
          <p className="charge-amount">{formatRupees(estimatedCharge)}</p>

          <dl className="fare-breakdown">
            <div>
              <dt>Base fare</dt>
              <dd>{formatRupees(BASE_FARE)}</dd>
            </div>
            <div>
              <dt>
                Weight charge
                <small>
                  {isWeightValid ? `${weightValue} kg × ₹${RATE_PER_KG}` : '—'}
                </small>
              </dt>
              <dd>{formatRupees(weightCharge)}</dd>
            </div>
            {form.serviceType === 'express' && (
              <div>
                <dt>Express service</dt>
                <dd>× {EXPRESS_MULTIPLIER}</dd>
              </div>
            )}
            <div className="fare-total">
              <dt>Rounded total</dt>
              <dd>{formatRupees(estimatedCharge)}</dd>
            </div>
          </dl>

          {isWeightValid ? (
            <p className="field-hint">
              Formula:{' '}
              {form.serviceType === 'express'
                ? '(₹50 + ₹20 × kg) × 1.5'
                : '₹50 + ₹20 × kg'}
            </p>
          ) : (
            <p className="field-hint">
              Enter a weight greater than 0 kg to see the estimate.
            </p>
          )}
        </aside>
      </div>
    </section>
  )
}
