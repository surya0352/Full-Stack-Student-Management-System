import {
  Award,
  BookOpen,
  Calendar,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Shield,
  Trash2,
  User,
  X
} from 'lucide-react';
import {
  formatGpa,
  getAvatarHue,
  getInitials,
  getStatusTone
} from '../utils/formatters.js';

export default function StudentDetailModal({ student, onClose, onEdit, onDelete }) {
  if (!student) return null;

  const fullName = `${student.first_name} ${student.last_name}`;
  const hue = getAvatarHue(fullName);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal modal--md"
        role="dialog"
        aria-modal="true"
        aria-labelledby="student-detail-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal__header">
          <div className="student-cell">
            <span className={`avatar avatar--xl avatar--${hue}`}>
              {getInitials(student.first_name, student.last_name)}
            </span>
            <div>
              <h2 id="student-detail-title">{fullName}</h2>
              <div className="detail-badges">
                <span className="roll-chip">{student.roll_number}</span>
                <span className={`badge ${getStatusTone(student.enrollment_status)}`}>
                  {student.enrollment_status}
                </span>
              </div>
            </div>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        <div className="modal__body">
          <div className="detail-grid">
            <div className="detail-item">
              <span className="detail-item__label">
                <BookOpen size={14} /> Department &amp; Course
              </span>
              <span className="detail-item__value">
                {student.department} — {student.course}
              </span>
            </div>

            <div className="detail-item">
              <span className="detail-item__label">
                <Award size={14} /> Semester &amp; GPA
              </span>
              <span className="detail-item__value">
                Semester {student.semester} · GPA {formatGpa(student.gpa)} / 4.00
              </span>
            </div>

            <div className="detail-item">
              <span className="detail-item__label">
                <Mail size={14} /> Email
              </span>
              <span className="detail-item__value">{student.email}</span>
            </div>

            <div className="detail-item">
              <span className="detail-item__label">
                <Phone size={14} /> Phone
              </span>
              <span className="detail-item__value">{student.phone || 'Not provided'}</span>
            </div>

            <div className="detail-item">
              <span className="detail-item__label">
                <User size={14} /> Gender &amp; Date of Birth
              </span>
              <span className="detail-item__value">
                {student.gender}
                {student.date_of_birth ? ` · ${student.date_of_birth}` : ''}
              </span>
            </div>

            <div className="detail-item">
              <span className="detail-item__label">
                <Calendar size={14} /> Enrolled Date
              </span>
              <span className="detail-item__value">{student.enrolled_at || '—'}</span>
            </div>

            <div className="detail-item detail-item--full">
              <span className="detail-item__label">
                <MapPin size={14} /> Address
              </span>
              <span className="detail-item__value">{student.address || 'Not provided'}</span>
            </div>

            <div className="detail-item detail-item--full">
              <span className="detail-item__label">
                <Shield size={14} /> Guardian Contact
              </span>
              <span className="detail-item__value">
                {student.guardian_name || 'Not provided'}
                {student.guardian_phone ? ` (${student.guardian_phone})` : ''}
              </span>
            </div>
          </div>
        </div>

        <div className="modal__footer">
          <button
            type="button"
            className="btn btn--danger-outline"
            onClick={() => onDelete(student)}
          >
            <Trash2 size={15} />
            <span>Delete</span>
          </button>
          <div className="modal__footer-right">
            <button type="button" className="btn btn--secondary" onClick={onClose}>
              Close
            </button>
            <button type="button" className="btn btn--primary" onClick={() => onEdit(student)}>
              <Pencil size={15} />
              <span>Edit Student</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
