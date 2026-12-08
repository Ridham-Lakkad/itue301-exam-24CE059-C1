export default function AgentPanel() {
  return (
    <section className="page" aria-labelledby="agent-heading">
      <header className="page-heading">
        <p className="eyebrow">Operations</p>
        <h1 id="agent-heading">Agent Panel</h1>
        <p>
          Use this workspace to move parcels through the delivery process. This
          page is available only to users with the agent role.
        </p>
      </header>

      <div className="info-banner">
        <strong>Agent-only area.</strong> Status changes will be sent to the
        backend and recorded against the parcel's tracking history.
      </div>

      <div className="panel">
        <h2>Update parcel status</h2>
        <p className="muted">
          Search for a tracking ID and choose the next status. The controls are
          a placeholder until the parcel API is connected in a later task.
        </p>

        <div className="placeholder-form">
          <div className="form-field">
            <label htmlFor="agent-tracking">Tracking ID</label>
            <input
              id="agent-tracking"
              type="text"
              placeholder="e.g. SP-2026-0001"
              disabled
            />
          </div>

          <div className="form-field">
            <label htmlFor="agent-status">New status</label>
            <select id="agent-status" disabled>
              <option>Booked</option>
              <option>In Transit</option>
              <option>Out for Delivery</option>
              <option>Delivered</option>
              <option>Cancelled</option>
            </select>
          </div>

          <button type="button" className="btn btn-primary" disabled>
            Update status
          </button>
        </div>

        <p className="field-hint">
          These controls stay disabled until backend integration is complete.
        </p>
      </div>
    </section>
  )
}
