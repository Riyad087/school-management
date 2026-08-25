import { FiAlertTriangle, FiX } from 'react-icons/fi'

function ConfirmDialog({ open, title = 'Confirm action', message, confirmLabel = 'Confirm', busy = false, onConfirm, onCancel }) {
  if (!open) return null
  return <div className="confirm-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onCancel()}><div className="confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="confirm-title"><button type="button" className="confirm-close" onClick={onCancel} aria-label="Close dialog"><FiX /></button><span className="confirm-icon"><FiAlertTriangle /></span><h2 id="confirm-title">{title}</h2><p>{message}</p><div className="confirm-actions"><button type="button" className="btn btn-light" onClick={onCancel} disabled={busy}>Cancel</button><button type="button" className="btn btn-danger" onClick={onConfirm} disabled={busy}>{busy ? 'Working...' : confirmLabel}</button></div></div></div>
}
export default ConfirmDialog
