import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  COURSES,
  DEPARTMENTS,
  ENROLLMENT_STATUSES,
  GENDERS,
  SEMESTERS
} from '../constants/options.js';

const INITIAL_FORM = {
  roll_number: '',
  first_name: '',
  last_name: '',
  email: '',
  phone: '',
  date_of_birth: '',
  gender: 'Prefer not to say',
  department: 'Computer Science',
  course: 'B.Tech Computer Science',
  semester: 1,
  gpa: '',
  enrollment_status: 'Active',
  address: '',
  guardian_name: '',
  guardian_phone: '',
  enrolled_at: new Date().toISOString().slice(0, 10)
};

export default function StudentFormModal({
  isOpen,
  student,
  onClose,
  onSubmit,
  isSubmitting
}) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');

  const isEditing = Boolean(student);

  useEffect(() => {
    if (!isOpen) return;
    if (student) {
      setForm({
        roll_number: student.roll_number || '',
        first_name: student.first_name || '',
        last_name: student.last_name || '',
        email: student.email || '',
        phone: student.phone || '',
        date_of_birth: student.date_of_birth ? String(student.date_of_birth).slice(0, 10) : '',
        gender: student.gender || 'Prefer not to say',
        department: student.department || 'Computer Science',
        course: student.course || 'B.Tech Computer Science',
        semester: student.semester ?? 1,
        gpa: student.gpa !== null && student.gpa !== undefined ? String(student.gpa) : '',
        enrollment_status: student.enrollment_status || 'Active',
        address: student.address || '',
        guardian_name: student.guardian_name || '',
        guardian_phone: student.guardian_phone || '',
        enrolled_at: student.enrolled_at
          ? String(student.enrolled_at).slice(0, 10)
          : new Date().toISOString().slice(0, 10)
      });
    } else {
      setForm({
        ...INITIAL_FORM,
        enrolled_at: new Date().toISOString().slice(0, 10)
      });
    }
    setErrors({});
    setFormError('');
  }, [isOpen, student]);

  if (!isOpen) return null;

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (formError) setFormError('');
  };

  const validateClient = () => {
    const nextErrors = {};
    if (!form.roll_number.trim()) nextErrors.roll_number = 'Roll number is required.';
    if (!form.first_name.trim()) nextErrors.first_name = 'First name is required.';
    if (!form.last_name.trim()) nextErrors.last_name = 'Last name is required.';
    if (!form.email.trim()) {
      nextErrors.email = 'Email is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (!form.department.trim()) nextErrors.department = 'Department is required.';
    if (!form.course.trim()) nextErrors.course = 'Course is required.';
    if (form.gpa !== '') {
      const g = Number(form.gpa);
      if (Number.isNaN(g) || g < 0 || g > 4) {
        nextErrors.gpa = 'GPA must be between 0.00 and 4.00.';
      }
    }
    return nextErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const clientErrors = validateClient();
    if (Object.keys(clientErrors).length > 0) {
      setErrors(clientErrors);
      return;
    }

    const payload = {
      ...form,
      semester: Number(form.semester),
      gpa: form.gpa === '' ? null : Number(form.gpa)
    };

    try {
      await onSubmit(payload);
    } catch (err) {
      if (Array.isArray(err.errors) && err.errors.length > 0) {
        const fieldMap = {};
        err.errors.forEach((item) => {
          if (item.field) fieldMap[item.field] = item.message;
        });
        setErrors(fieldMap);
      }
      setFormError(err.message || 'Could not save student.');
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal modal--lg"
        role="dialog"
        aria-modal="true"
        aria-labelledby="student-form-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal__header">
          <div>
            <h2 id="student-form-title">
              {isEditing ? 'Edit Student Record' : 'Enroll New Student'}
            </h2>
            <p className="modal__subtitle">
              {isEditing
                ? `Updating ${student.first_name} ${student.last_name} (${student.roll_number})`
                : 'Fill in academic, contact, and guardian details below.'}
            </p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal__body" noValidate>
          {formError && <div className="alert alert--error">{formError}</div>}

          <div className="form-section-title">Identity &amp; Contact</div>
          <div className="form-grid">
            <div className="form-field">
              <label htmlFor="roll_number">Roll Number *</label>
              <input
                id="roll_number"
                type="text"
                placeholder="e.g. CS2025012"
                value={form.roll_number}
                onChange={(e) => handleChange('roll_number', e.target.value)}
              />
              {errors.roll_number && <span className="field-error">{errors.roll_number}</span>}
            </div>

            <div className="form-field">
              <label htmlFor="email">Email Address *</label>
              <input
                id="email"
                type="email"
                placeholder="student@campus.edu"
                value={form.email}
                onChange={(e) => handleChange('email', e.target.value)}
              />
              {errors.email && <span className="field-error">{errors.email}</span>}
            </div>

            <div className="form-field">
              <label htmlFor="first_name">First Name *</label>
              <input
                id="first_name"
                type="text"
                placeholder="First name"
                value={form.first_name}
                onChange={(e) => handleChange('first_name', e.target.value)}
              />
              {errors.first_name && <span className="field-error">{errors.first_name}</span>}
            </div>

            <div className="form-field">
              <label htmlFor="last_name">Last Name *</label>
              <input
                id="last_name"
                type="text"
                placeholder="Last name"
                value={form.last_name}
                onChange={(e) => handleChange('last_name', e.target.value)}
              />
              {errors.last_name && <span className="field-error">{errors.last_name}</span>}
            </div>

            <div className="form-field">
              <label htmlFor="phone">Phone Number</label>
              <input
                id="phone"
                type="tel"
                placeholder="+91-9876543210"
                value={form.phone}
                onChange={(e) => handleChange('phone', e.target.value)}
              />
              {errors.phone && <span className="field-error">{errors.phone}</span>}
            </div>

            <div className="form-field">
              <label htmlFor="date_of_birth">Date of Birth</label>
              <input
                id="date_of_birth"
                type="date"
                value={form.date_of_birth}
                onChange={(e) => handleChange('date_of_birth', e.target.value)}
              />
              {errors.date_of_birth && <span className="field-error">{errors.date_of_birth}</span>}
            </div>

            <div className="form-field">
              <label htmlFor="gender">Gender</label>
              <select
                id="gender"
                value={form.gender}
                onChange={(e) => handleChange('gender', e.target.value)}
              >
                {GENDERS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="enrolled_at">Enrollment Date</label>
              <input
                id="enrolled_at"
                type="date"
                value={form.enrolled_at}
                onChange={(e) => handleChange('enrolled_at', e.target.value)}
              />
            </div>
          </div>

          <div className="form-section-title">Academic Details</div>
          <div className="form-grid">
            <div className="form-field">
              <label htmlFor="department">Department *</label>
              <select
                id="department"
                value={form.department}
                onChange={(e) => handleChange('department', e.target.value)}
              >
                {DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
              {errors.department && <span className="field-error">{errors.department}</span>}
            </div>

            <div className="form-field">
              <label htmlFor="course">Course / Program *</label>
              <input
                id="course"
                list="course-suggestions"
                placeholder="B.Tech Computer Science"
                value={form.course}
                onChange={(e) => handleChange('course', e.target.value)}
              />
              <datalist id="course-suggestions">
                {COURSES.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
              {errors.course && <span className="field-error">{errors.course}</span>}
            </div>

            <div className="form-field">
              <label htmlFor="semester">Semester *</label>
              <select
                id="semester"
                value={form.semester}
                onChange={(e) => handleChange('semester', Number(e.target.value))}
              >
                {SEMESTERS.map((sem) => (
                  <option key={sem} value={sem}>
                    Semester {sem}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="gpa">GPA (0.00 – 4.00)</label>
              <input
                id="gpa"
                type="number"
                step="0.01"
                min="0"
                max="4"
                placeholder="3.75"
                value={form.gpa}
                onChange={(e) => handleChange('gpa', e.target.value)}
              />
              {errors.gpa && <span className="field-error">{errors.gpa}</span>}
            </div>

            <div className="form-field">
              <label htmlFor="enrollment_status">Status</label>
              <select
                id="enrollment_status"
                value={form.enrollment_status}
                onChange={(e) => handleChange('enrollment_status', e.target.value)}
              >
                {ENROLLMENT_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field form-field--full">
              <label htmlFor="address">Address</label>
              <input
                id="address"
                type="text"
                placeholder="Street, City, State"
                value={form.address}
                onChange={(e) => handleChange('address', e.target.value)}
              />
            </div>
          </div>

          <div className="form-section-title">Guardian Information (Optional)</div>
          <div className="form-grid">
            <div className="form-field">
              <label htmlFor="guardian_name">Guardian Name</label>
              <input
                id="guardian_name"
                type="text"
                placeholder="Parent or guardian name"
                value={form.guardian_name}
                onChange={(e) => handleChange('guardian_name', e.target.value)}
              />
            </div>

            <div className="form-field">
              <label htmlFor="guardian_phone">Guardian Phone</label>
              <input
                id="guardian_phone"
                type="tel"
                placeholder="+91-9876500000"
                value={form.guardian_phone}
                onChange={(e) => handleChange('guardian_phone', e.target.value)}
              />
            </div>
          </div>

          <div className="modal__footer">
            <button type="button" className="btn btn--secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn--primary" disabled={isSubmitting}>
              {isSubmitting
                ? 'Saving...'
                : isEditing
                  ? 'Save Changes'
                  : 'Create Student'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
