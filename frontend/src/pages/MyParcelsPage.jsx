import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export default function MyParcelsPage() {
  const { customer } = useAuth()
  const firstName = customer?.name ? customer.name.split(' ')[0] : ''

  return (
    <section className="page" aria-labelledby="my-parcels-heading">
      <header className="page-heading page-heading-row">
        <div>
          <p className="eyebrow">Customer dashboard</p>
          <h1 id="my-parcels-heading">
            {firstName ? `${firstName}'s parcels` : 'My parcels'}
          </h1>
          <p>
            Every parcel you book will appear here with its latest tracking
            status and charge.
          </p>
        </div>
        <Link to="/book" className="btn btn-primary">
          Book a parcel
        </Link>
      </header>

      {/* Task 2 will fetch the customer's parcels and render the reusable
          ParcelCard component inside this container. No sample parcels are
          hardcoded in this task. */}
      <div className="parcel-grid">
        <div className="empty-state">
          <span className="empty-icon" aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              width="28"
              height="28"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
              <path d="m3.3 7 8.7 5 8.7-5" />
              <path d="M12 22V12" />
            </svg>
          </span>
          <h2>No parcels to show yet</h2>
          <p>
            Once parcel records are available from the backend, your tracking
            cards will appear in this space. You can create your first booking
            in the meantime.
          </p>
          <Link to="/book" className="btn btn-primary">
            Create a booking
          </Link>
        </div>
      </div>
    </section>
  )
}
