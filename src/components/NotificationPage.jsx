function NotificationPage({ alerts, onEdit }) {
  return (
    <section className="card">
      <div className="card-header"><div className="card-title">Semua Notifikasi Stok</div></div>
      <div className="notif-page">
        {alerts.length === 0 ? <div className="empty-state">Semua stok dalam kondisi aman.</div> : alerts.map((alert) => (
          <div className={`notif-item notif-${alert.status}`} key={`${alert.product.id}-${alert.variant.name}`}>
            <div className="notif-icon">{alert.status === 'danger' ? '0' : '!'}</div>
            <div className="fill">
              <div className="notif-title">{alert.variant.name}</div>
              <div className="notif-body">{alert.product.name}</div>
              <div className="notif-body">{alert.status === 'danger' ? 'Stok habis - restock segera' : `Stok ${alert.variant.stok} unit (min: ${alert.variant.min})`}</div>
            </div>
            <button className="btn btn-sm btn-primary" type="button" onClick={() => onEdit(alert.product)}>Update</button>
          </div>
        ))}
      </div>
    </section>
  )
}

export default NotificationPage
