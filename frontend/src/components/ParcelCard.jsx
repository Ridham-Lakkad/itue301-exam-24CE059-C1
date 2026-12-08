import { formatRupees } from '../utils/formatCurrency.js'

// Colour map for the five parcel statuses. Keeping colours in one object
// makes the badge logic short and easy to extend later.
const STATUS_STYLES = {
  booked: {
    label: 'Booked',
    backgroundColor: '#dbeafe',
    color: '#1d4ed8',
    borderColor: '#93c5fd',
  },
  'in-transit': {
    label: 'In Transit',
    backgroundColor: '#ffedd5',
    color: '#c2410c',
    borderColor: '#fdba74',
  },
  'out-for-delivery': {
    label: 'Out for Delivery',
    backgroundColor: '#f3e8ff',
    color: '#7e22ce',
    borderColor: '#d8b4fe',
  },
  delivered: {
    label: 'Delivered',
    backgroundColor: '#dcfce7',
    color: '#15803d',
    borderColor: '#86efac',
  },
  cancelled: {
    label: 'Cancelled',
    backgroundColor: '#f1f5f9',
    color: '#475569',
    borderColor: '#cbd5e1',
  },
}

const FALLBACK_STATUS_STYLE = STATUS_STYLES.cancelled

/**
 * Presentational parcel card.
 * It only receives props and displays them; it never fetches data.
 */
export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel = () => {},
}) {
  const statusStyle = STATUS_STYLES[status] || FALLBACK_STATUS_STYLE
  const statusLabel = statusStyle.label

  return (
    <article className="parcel-card">
      <div className="parcel-card-head">
        <div>
          <p className="parcel-label">Tracking ID</p>
          <p className="parcel-tracking">{trackingId}</p>
        </div>

        <div className="parcel-tags">
          {/* The express tag is rendered only for express parcels. */}
          {serviceType === 'express' && (
            <span className="tag tag-express">EXPRESS</span>
          )}

          <span
            className="status-badge"
            style={{
              backgroundColor: statusStyle.backgroundColor,
              color: statusStyle.color,
              borderColor: statusStyle.borderColor,
            }}
          >
            {statusLabel}
          </span>
        </div>
      </div>

      <dl className="parcel-details">
        <div>
          <dt>Destination</dt>
          <dd>{destinationCity}</dd>
        </div>
        <div>
          <dt>Weight</dt>
          <dd>{weightKg} kg</dd>
        </div>
        <div>
          <dt>Service</dt>
          <dd className="capitalize">{serviceType}</dd>
        </div>
      </dl>

      <div className="parcel-card-foot">
        <div>
          <span className="parcel-label">Charge</span>
          <span className="parcel-charge">{formatRupees(charge)}</span>
        </div>

        {/* A parcel can be cancelled only while it is still "booked". */}
        {status === 'booked' && (
          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={() => onCancel(trackingId)}
          >
            Cancel
          </button>
        )}
      </div>
    </article>
  )
}
