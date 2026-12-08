import { BookOpen, Eye, Mail, Pencil, Phone, Trash2 } from 'lucide-react';
import {
  formatGpa,
  getAvatarHue,
  getInitials,
  getStatusTone
} from '../utils/formatters.js';

export default function StudentGrid({ students, onView, onEdit, onDelete }) {
  return (
    <div className="student-grid">
      {students.map((student) => {
        const fullName = `${student.first_name} ${student.last_name}`;
        const hue = getAvatarHue(fullName);
        return (
          <article key={student.id} className="student-card">
            <div className="student-card__header">
              <div className="student-cell">
                <span className={`avatar avatar--lg avatar--${hue}`}>
                  {getInitials(student.first_name, student.last_name)}
                </span>
                <div>
                  <button
                    type="button"
                    className="student-name-link"
                    onClick={() => onView(student)}
                  >
                    {fullName}
                  </button>
                  <div className="roll-chip">{student.roll_number}</div>
                </div>
              </div>
              <span className={`badge ${getStatusTone(student.enrollment_status)}`}>
                {student.enrollment_status}
              </span>
            </div>

            <div className="student-card__body">
              <div className="card-meta-row">
                <BookOpen size={14} />
                <span>
                  {student.department} · {student.course}
                </span>
              </div>
              <div className="card-meta-row">
                <Mail size={14} />
                <span className="truncate">{student.email}</span>
              </div>
              {student.phone && (
                <div className="card-meta-row">
                  <Phone size={14} />
                  <span>{student.phone}</span>
                </div>
              )}
            </div>

            <div className="student-card__footer">
              <div className="card-metrics">
                <span>Sem {student.semester}</span>
                <span>GPA {formatGpa(student.gpa)}</span>
              </div>
              <div className="row-actions">
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => onView(student)}
                  title="View details"
                >
                  <Eye size={16} />
                </button>
                <button
                  type="button"
                  className="icon-btn icon-btn--edit"
                  onClick={() => onEdit(student)}
                  title="Edit"
                >
                  <Pencil size={16} />
                </button>
                <button
                  type="button"
                  className="icon-btn icon-btn--delete"
                  onClick={() => onDelete(student)}
                  title="Delete"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
