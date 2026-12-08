import { Eye, Mail, Pencil, Phone, Trash2 } from 'lucide-react';
import {
  formatGpa,
  getAvatarHue,
  getInitials,
  getStatusTone
} from '../utils/formatters.js';

export default function StudentTable({ students, onView, onEdit, onDelete }) {
  return (
    <div className="table-card">
      <div className="table-scroll">
        <table className="student-table">
          <thead>
            <tr>
              <th>Student</th>
              <th>Roll Number</th>
              <th>Department &amp; Course</th>
              <th>Semester</th>
              <th>GPA</th>
              <th>Status</th>
              <th>Contact</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {students.map((student) => {
              const fullName = `${student.first_name} ${student.last_name}`;
              const hue = getAvatarHue(fullName);
              return (
                <tr key={student.id}>
                  <td>
                    <div className="student-cell">
                      <span className={`avatar avatar--${hue}`}>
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
                        <div className="student-sub">{student.email}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className="roll-chip">{student.roll_number}</span>
                  </td>
                  <td>
                    <div className="dept-name">{student.department}</div>
                    <div className="student-sub">{student.course}</div>
                  </td>
                  <td>Sem {student.semester}</td>
                  <td>
                    <span className="gpa-pill">{formatGpa(student.gpa)}</span>
                  </td>
                  <td>
                    <span className={`badge ${getStatusTone(student.enrollment_status)}`}>
                      {student.enrollment_status}
                    </span>
                  </td>
                  <td>
                    <div className="contact-stack">
                      {student.phone ? (
                        <span className="contact-line">
                          <Phone size={12} /> {student.phone}
                        </span>
                      ) : (
                        <span className="student-sub">No phone</span>
                      )}
                      <span className="contact-line">
                        <Mail size={12} /> {student.email}
                      </span>
                    </div>
                  </td>
                  <td>
                    <div className="row-actions">
                      <button
                        type="button"
                        className="icon-btn"
                        onClick={() => onView(student)}
                        title="View student details"
                        aria-label={`View ${fullName}`}
                      >
                        <Eye size={16} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn icon-btn--edit"
                        onClick={() => onEdit(student)}
                        title="Edit student"
                        aria-label={`Edit ${fullName}`}
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn icon-btn--delete"
                        onClick={() => onDelete(student)}
                        title="Delete student"
                        aria-label={`Delete ${fullName}`}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
