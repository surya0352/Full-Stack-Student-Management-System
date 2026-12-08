import { createBootstrapConnection, getDatabaseName, getPool } from './db.js';

const CREATE_STUDENTS_TABLE_SQL = `
CREATE TABLE IF NOT EXISTS students (
  id INT AUTO_INCREMENT PRIMARY KEY,
  roll_number VARCHAR(30) NOT NULL UNIQUE,
  first_name VARCHAR(60) NOT NULL,
  last_name VARCHAR(60) NOT NULL,
  email VARCHAR(120) NOT NULL UNIQUE,
  phone VARCHAR(20) DEFAULT NULL,
  date_of_birth DATE DEFAULT NULL,
  gender ENUM('Male', 'Female', 'Non-Binary', 'Prefer not to say') DEFAULT 'Prefer not to say',
  department VARCHAR(80) NOT NULL,
  course VARCHAR(100) NOT NULL,
  semester TINYINT UNSIGNED NOT NULL DEFAULT 1,
  gpa DECIMAL(3, 2) DEFAULT NULL,
  enrollment_status ENUM('Active', 'Inactive', 'Graduated', 'Suspended') NOT NULL DEFAULT 'Active',
  address VARCHAR(255) DEFAULT NULL,
  guardian_name VARCHAR(100) DEFAULT NULL,
  guardian_phone VARCHAR(20) DEFAULT NULL,
  enrolled_at DATE NOT NULL DEFAULT (CURRENT_DATE),
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_students_name (first_name, last_name),
  INDEX idx_students_department (department),
  INDEX idx_students_status (enrollment_status),
  INDEX idx_students_semester (semester)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
`;

export const SAMPLE_STUDENTS = [
  {
    roll_number: 'CS2024001',
    first_name: 'Aarav',
    last_name: 'Sharma',
    email: 'aarav.sharma@campus.edu',
    phone: '+91-9876543210',
    date_of_birth: '2004-05-14',
    gender: 'Male',
    department: 'Computer Science',
    course: 'B.Tech Computer Science',
    semester: 6,
    gpa: 3.86,
    enrollment_status: 'Active',
    address: '42 MG Road, Bengaluru, KA',
    guardian_name: 'Rajesh Sharma',
    guardian_phone: '+91-9876501122',
    enrolled_at: '2022-08-01'
  },
  {
    roll_number: 'CS2024002',
    first_name: 'Priya',
    last_name: 'Nair',
    email: 'priya.nair@campus.edu',
    phone: '+91-9823456710',
    date_of_birth: '2004-09-22',
    gender: 'Female',
    department: 'Computer Science',
    course: 'B.Tech AI & Data Science',
    semester: 6,
    gpa: 3.94,
    enrollment_status: 'Active',
    address: '18 Marine Drive, Kochi, KL',
    guardian_name: 'Suresh Nair',
    guardian_phone: '+91-9823409988',
    enrolled_at: '2022-08-01'
  },
  {
    roll_number: 'EC2023015',
    first_name: 'Rohan',
    last_name: 'Verma',
    email: 'rohan.verma@campus.edu',
    phone: '+91-9712345678',
    date_of_birth: '2003-11-08',
    gender: 'Male',
    department: 'Electronics',
    course: 'B.Tech ECE',
    semester: 8,
    gpa: 3.52,
    enrollment_status: 'Active',
    address: '110 Civil Lines, Jaipur, RJ',
    guardian_name: 'Anita Verma',
    guardian_phone: '+91-9712304455',
    enrolled_at: '2021-08-05'
  },
  {
    roll_number: 'ME2022042',
    first_name: 'Sneha',
    last_name: 'Kulkarni',
    email: 'sneha.kulkarni@campus.edu',
    phone: '+91-9890123456',
    date_of_birth: '2002-03-19',
    gender: 'Female',
    department: 'Mechanical',
    course: 'B.Tech Mechanical Engineering',
    semester: 8,
    gpa: 3.74,
    enrollment_status: 'Graduated',
    address: '7 FC Road, Pune, MH',
    guardian_name: 'Prakash Kulkarni',
    guardian_phone: '+91-9890102233',
    enrolled_at: '2020-08-10'
  },
  {
    roll_number: 'IT2024009',
    first_name: 'Vikram',
    last_name: 'Patel',
    email: 'vikram.patel@campus.edu',
    phone: '+91-9909876543',
    date_of_birth: '2005-01-30',
    gender: 'Male',
    department: 'Information Tech',
    course: 'B.Tech Information Technology',
    semester: 4,
    gpa: 3.41,
    enrollment_status: 'Active',
    address: '25 Navrangpura, Ahmedabad, GJ',
    guardian_name: 'Meena Patel',
    guardian_phone: '+91-9909801122',
    enrolled_at: '2023-08-01'
  },
  {
    roll_number: 'CS2025011',
    first_name: 'Ananya',
    last_name: 'Iyer',
    email: 'ananya.iyer@campus.edu',
    phone: '+91-9840123456',
    date_of_birth: '2006-07-12',
    gender: 'Female',
    department: 'Computer Science',
    course: 'B.Tech Computer Science',
    semester: 2,
    gpa: 3.91,
    enrollment_status: 'Active',
    address: '9 Adyar Main Rd, Chennai, TN',
    guardian_name: 'Venkatesh Iyer',
    guardian_phone: '+91-9840105566',
    enrolled_at: '2024-08-01'
  },
  {
    roll_number: 'BA2023027',
    first_name: 'Kabir',
    last_name: 'Mehta',
    email: 'kabir.mehta@campus.edu',
    phone: '+91-9811223344',
    date_of_birth: '2003-04-25',
    gender: 'Male',
    department: 'Business Admin',
    course: 'BBA Finance & Analytics',
    semester: 6,
    gpa: 3.18,
    enrollment_status: 'Inactive',
    address: '54 Connaught Place, New Delhi',
    guardian_name: 'Sanjay Mehta',
    guardian_phone: '+91-9811209900',
    enrolled_at: '2022-08-01'
  },
  {
    roll_number: 'CE2024018',
    first_name: 'Divya',
    last_name: 'Reddy',
    email: 'divya.reddy@campus.edu',
    phone: '+91-9849012345',
    date_of_birth: '2004-12-03',
    gender: 'Female',
    department: 'Civil',
    course: 'B.Tech Civil Engineering',
    semester: 4,
    gpa: 3.65,
    enrollment_status: 'Active',
    address: '12 Banjara Hills, Hyderabad, TS',
    guardian_name: 'Ramesh Reddy',
    guardian_phone: '+91-9849007788',
    enrolled_at: '2023-08-01'
  },
  {
    roll_number: 'IT2022031',
    first_name: 'Arjun',
    last_name: 'Desai',
    email: 'arjun.desai@campus.edu',
    phone: '+91-9765432109',
    date_of_birth: '2002-08-17',
    gender: 'Male',
    department: 'Information Tech',
    course: 'B.Tech Information Technology',
    semester: 8,
    gpa: 2.75,
    enrollment_status: 'Suspended',
    address: '88 Alkapuri, Vadodara, GJ',
    guardian_name: 'Kiran Desai',
    guardian_phone: '+91-9765403322',
    enrolled_at: '2020-08-10'
  },
  {
    roll_number: 'EC2025004',
    first_name: 'Meera',
    last_name: 'Joshi',
    email: 'meera.joshi@campus.edu',
    phone: '+91-9822334455',
    date_of_birth: '2005-10-09',
    gender: 'Female',
    department: 'Electronics',
    course: 'B.Tech Embedded Systems',
    semester: 2,
    gpa: 3.79,
    enrollment_status: 'Active',
    address: '31 Shivaji Nagar, Nagpur, MH',
    guardian_name: 'Deepak Joshi',
    guardian_phone: '+91-9822301199',
    enrolled_at: '2024-08-01'
  }
];

export async function initDatabase() {
  const dbName = getDatabaseName();
  const safeDbName = dbName.replace(/[^a-zA-Z0-9_]/g, '');
  if (!safeDbName) {
    throw new Error('Invalid database name configured.');
  }

  let connection;
  try {
    connection = await createBootstrapConnection();
    await connection.query(
      `CREATE DATABASE IF NOT EXISTS \`${safeDbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
  } finally {
    if (connection) {
      await connection.end();
    }
  }

  const pool = getPool();
  await pool.query(CREATE_STUDENTS_TABLE_SQL);
}

export async function seedDatabase() {
  await initDatabase();
  const pool = getPool();

  const insertSql = `
    INSERT INTO students (
      roll_number, first_name, last_name, email, phone, date_of_birth, gender,
      department, course, semester, gpa, enrollment_status, address,
      guardian_name, guardian_phone, enrolled_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON DUPLICATE KEY UPDATE
      first_name = VALUES(first_name),
      last_name = VALUES(last_name),
      department = VALUES(department),
      course = VALUES(course),
      semester = VALUES(semester),
      gpa = VALUES(gpa),
      enrollment_status = VALUES(enrollment_status)
  `;

  for (const s of SAMPLE_STUDENTS) {
    await pool.query(insertSql, [
      s.roll_number,
      s.first_name,
      s.last_name,
      s.email,
      s.phone,
      s.date_of_birth,
      s.gender,
      s.department,
      s.course,
      s.semester,
      s.gpa,
      s.enrollment_status,
      s.address,
      s.guardian_name,
      s.guardian_phone,
      s.enrolled_at
    ]);
  }

  return SAMPLE_STUDENTS.length;
}
