function HistoryPage({ history, onClear }) {
  return (
    <section className="card">
      <div className="card-header">
        <div>
          <div className="card-title">Histori Perubahan Stok</div>
          <div className="card-sub">Semua update stok yang dilakukan</div>
        </div>
        <button className="btn btn-sm btn-danger" type="button" onClick={onClear}>Hapus Histori</button>
      </div>
      {history.length === 0 ? <div className="empty-state">Belum ada histori perubahan stok.</div> : history.map((item) => (
        <div className="hist-item" key={item.id ?? `${item.name}-${item.detail}-${item.time}`}>
          <div className={`hist-icon hist-${item.dir}`}>{item.dir === 'up' ? '+' : '-'}</div>
          <div className="fill">
            <div className="hist-name">{item.name}</div>
            <div className="hist-detail">{item.detail}</div>
          </div>
          <div className="hist-time">{item.date}<br />{item.time}</div>
        </div>
      ))}
    </section>
  )
}

export default HistoryPage
