const ALLOWED_GENDERS = ['Male', 'Female', 'Non-Binary', 'Prefer not to say'];
const ALLOWED_STATUSES = ['Active', 'Inactive', 'Graduated', 'Suspended'];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function cleanString(value) {
  if (value === undefined || value === null) return null;
  const trimmed = String(value).trim();
  return trimmed.length > 0 ? trimmed : null;
}

export function validateStudentPayload(payload = {}, { partial = false } = {}) {
  const errors = [];
  const data = {};

  if (!partial || payload.roll_number !== undefined) {
    const roll = cleanString(payload.roll_number);
    if (!roll) {
      errors.push({ field: 'roll_number', message: 'Roll number is required.' });
    } else if (roll.length > 30) {
      errors.push({ field: 'roll_number', message: 'Roll number must be 30 characters or less.' });
    } else {
      data.roll_number = roll.toUpperCase();
    }
  }

  if (!partial || payload.first_name !== undefined) {
    const firstName = cleanString(payload.first_name);
    if (!firstName) {
      errors.push({ field: 'first_name', message: 'First name is required.' });
    } else if (firstName.length > 60) {
      errors.push({ field: 'first_name', message: 'First name must be 60 characters or less.' });
    } else {
      data.first_name = firstName;
    }
  }

  if (!partial || payload.last_name !== undefined) {
    const lastName = cleanString(payload.last_name);
    if (!lastName) {
      errors.push({ field: 'last_name', message: 'Last name is required.' });
    } else if (lastName.length > 60) {
      errors.push({ field: 'last_name', message: 'Last name must be 60 characters or less.' });
    } else {
      data.last_name = lastName;
    }
  }

  if (!partial || payload.email !== undefined) {
    const email = cleanString(payload.email);
    if (!email) {
      errors.push({ field: 'email', message: 'Email is required.' });
    } else if (!EMAIL_REGEX.test(email) || email.length > 120) {
      errors.push({ field: 'email', message: 'Please provide a valid email address.' });
    } else {
      data.email = email.toLowerCase();
    }
  }

  if (payload.phone !== undefined || !partial) {
    const phone = cleanString(payload.phone);
    if (phone && phone.length > 20) {
      errors.push({ field: 'phone', message: 'Phone number must be 20 characters or less.' });
    } else {
      data.phone = phone;
    }
  }

  if (payload.date_of_birth !== undefined || !partial) {
    const dob = cleanString(payload.date_of_birth);
    if (dob && !DATE_REGEX.test(dob)) {
      errors.push({ field: 'date_of_birth', message: 'Date of birth must use YYYY-MM-DD format.' });
    } else {
      data.date_of_birth = dob;
    }
  }

  if (payload.gender !== undefined || !partial) {
    const gender = cleanString(payload.gender) || 'Prefer not to say';
    if (!ALLOWED_GENDERS.includes(gender)) {
      errors.push({
        field: 'gender',
        message: `Gender must be one of: ${ALLOWED_GENDERS.join(', ')}.`
      });
    } else {
      data.gender = gender;
    }
  }

  if (!partial || payload.department !== undefined) {
    const department = cleanString(payload.department);
    if (!department) {
      errors.push({ field: 'department', message: 'Department is required.' });
    } else if (department.length > 80) {
      errors.push({ field: 'department', message: 'Department must be 80 characters or less.' });
    } else {
      data.department = department;
    }
  }

  if (!partial || payload.course !== undefined) {
    const course = cleanString(payload.course);
    if (!course) {
      errors.push({ field: 'course', message: 'Course is required.' });
    } else if (course.length > 100) {
      errors.push({ field: 'course', message: 'Course must be 100 characters or less.' });
    } else {
      data.course = course;
    }
  }

  if (!partial || payload.semester !== undefined) {
    const rawSem = payload.semester === undefined || payload.semester === '' ? 1 : Number(payload.semester);
    if (!Number.isInteger(rawSem) || rawSem < 1 || rawSem > 12) {
      errors.push({ field: 'semester', message: 'Semester must be a whole number between 1 and 12.' });
    } else {
      data.semester = rawSem;
    }
  }

  if (payload.gpa !== undefined || !partial) {
    if (payload.gpa === '' || payload.gpa === null || payload.gpa === undefined) {
      data.gpa = null;
    } else {
      const gpaNum = Number(payload.gpa);
      if (Number.isNaN(gpaNum) || gpaNum < 0 || gpaNum > 4.0) {
        errors.push({ field: 'gpa', message: 'GPA must be between 0.00 and 4.00.' });
      } else {
        data.gpa = Number(gpaNum.toFixed(2));
      }
    }
  }

  if (payload.enrollment_status !== undefined || !partial) {
    const status = cleanString(payload.enrollment_status) || 'Active';
    if (!ALLOWED_STATUSES.includes(status)) {
      errors.push({
        field: 'enrollment_status',
        message: `Enrollment status must be one of: ${ALLOWED_STATUSES.join(', ')}.`
      });
    } else {
      data.enrollment_status = status;
    }
  }

  if (payload.address !== undefined || !partial) {
    const address = cleanString(payload.address);
    if (address && address.length > 255) {
      errors.push({ field: 'address', message: 'Address must be 255 characters or less.' });
    } else {
      data.address = address;
    }
  }

  if (payload.guardian_name !== undefined || !partial) {
    const guardianName = cleanString(payload.guardian_name);
    if (guardianName && guardianName.length > 100) {
      errors.push({ field: 'guardian_name', message: 'Guardian name must be 100 characters or less.' });
    } else {
      data.guardian_name = guardianName;
    }
  }

  if (payload.guardian_phone !== undefined || !partial) {
    const guardianPhone = cleanString(payload.guardian_phone);
    if (guardianPhone && guardianPhone.length > 20) {
      errors.push({ field: 'guardian_phone', message: 'Guardian phone must be 20 characters or less.' });
    } else {
      data.guardian_phone = guardianPhone;
    }
  }

  if (payload.enrolled_at !== undefined || !partial) {
    const enrolledAt = cleanString(payload.enrolled_at);
    if (enrolledAt && !DATE_REGEX.test(enrolledAt)) {
      errors.push({ field: 'enrolled_at', message: 'Enrolled date must use YYYY-MM-DD format.' });
    } else {
      data.enrolled_at = enrolledAt || new Date().toISOString().slice(0, 10);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    data
  };
}

export function parseListQuery(query = {}) {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(query.limit, 10) || 10));
  const search = query.search ? String(query.search).trim() : '';
  const department = query.department ? String(query.department).trim() : '';
  const status = query.status ? String(query.status).trim() : '';
  const semester = query.semester ? Number.parseInt(query.semester, 10) : null;

  const allowedSortColumns = {
    created_at: 'created_at',
    roll_number: 'roll_number',
    first_name: 'first_name',
    gpa: 'gpa',
    semester: 'semester',
    department: 'department'
  };
  const sortBy = allowedSortColumns[query.sortBy] || 'created_at';
  const sortOrder = String(query.sortOrder).toLowerCase() === 'asc' ? 'ASC' : 'DESC';

  return {
    page,
    limit,
    offset: (page - 1) * limit,
    search,
    department,
    status,
    semester: Number.isInteger(semester) && semester >= 1 && semester <= 12 ? semester : null,
    sortBy,
    sortOrder
  };
}
