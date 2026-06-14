function ConfirmModal({ title, description, onCancel, onConfirm }) {
  return (
    <div className="modal-overlay open" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onCancel()}>
      <div className="modal modal-small" role="dialog" aria-modal="true">
        <div className="modal-header">
          <div className="modal-title">{title}</div>
          <div className="modal-sub">{description}</div>
        </div>
        <div className="modal-footer">
          <button className="btn" type="button" onClick={onCancel}>Batal</button>
          <button className="btn btn-danger" type="button" onClick={onConfirm}>Hapus Permanen</button>
        </div>
      </div>
    </div>
  )
}

export default ConfirmModal
