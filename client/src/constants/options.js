export const DEPARTMENTS = [
  'Computer Science',
  'Information Tech',
  'Electronics',
  'Mechanical',
  'Civil',
  'Business Admin'
];

export const COURSES = [
  'B.Tech Computer Science',
  'B.Tech AI & Data Science',
  'B.Tech Information Technology',
  'B.Tech ECE',
  'B.Tech Embedded Systems',
  'B.Tech Mechanical Engineering',
  'B.Tech Civil Engineering',
  'BBA Finance & Analytics',
  'MCA',
  'MBA'
];

export const GENDERS = ['Male', 'Female', 'Non-Binary', 'Prefer not to say'];

export const ENROLLMENT_STATUSES = ['Active', 'Inactive', 'Graduated', 'Suspended'];

export const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8];

export const SORT_OPTIONS = [
  { value: 'created_at:desc', label: 'Newest First' },
  { value: 'created_at:asc', label: 'Oldest First' },
  { value: 'first_name:asc', label: 'Name (A → Z)' },
  { value: 'first_name:desc', label: 'Name (Z → A)' },
  { value: 'gpa:desc', label: 'Highest GPA' },
  { value: 'gpa:asc', label: 'Lowest GPA' },
  { value: 'roll_number:asc', label: 'Roll No (Asc)' },
  { value: 'semester:desc', label: 'Highest Semester' }
];
