import { AlertTriangle, X } from 'lucide-react';

export default function DeleteConfirmModal({ student, onCancel, onConfirm, isDeleting }) {
  if (!student) return null;

  return (
    <div className="modal-backdrop" onClick={onCancel}>
      <div
        className="modal modal--sm"
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-confirm-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal__header">
          <div className="delete-title-wrap">
            <span className="danger-icon">
              <AlertTriangle size={20} />
            </span>
            <h2 id="delete-confirm-title">Delete Student?</h2>
          </div>
          <button type="button" className="icon-btn" onClick={onCancel} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div className="modal__body">
          <p className="delete-copy">
            Are you sure you want to remove{' '}
            <strong>
              {student.first_name} {student.last_name}
            </strong>{' '}
            (<span className="mono">{student.roll_number}</span>)? This action cannot be undone.
          </p>
        </div>

        <div className="modal__footer">
          <button type="button" className="btn btn--secondary" onClick={onCancel}>
            Cancel
          </button>
          <button
            type="button"
            className="btn btn--danger"
            onClick={onConfirm}
            disabled={isDeleting}
          >
            {isDeleting ? 'Deleting...' : 'Yes, Delete Student'}
          </button>
        </div>
      </div>
    </div>
  );
}
