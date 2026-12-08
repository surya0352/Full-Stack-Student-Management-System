import { getPool } from '../config/db.js';

function buildFilterWhere({ search, department, status, semester }) {
  const conditions = [];
  const params = [];

  if (search) {
    const term = `%${search}%`;
    conditions.push(
      `(roll_number LIKE ? OR first_name LIKE ? OR last_name LIKE ? OR CONCAT(first_name, ' ', last_name) LIKE ? OR email LIKE ? OR course LIKE ? OR department LIKE ?)`
    );
    params.push(term, term, term, term, term, term, term);
  }

  if (department && department !== 'All') {
    conditions.push('department = ?');
    params.push(department);
  }

  if (status && status !== 'All') {
    conditions.push('enrollment_status = ?');
    params.push(status);
  }

  if (semester) {
    conditions.push('semester = ?');
    params.push(semester);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  return { whereClause, params };
}

export function createStudentModel(poolProvider = getPool) {
  return {
    async findAll(filters) {
      const pool = poolProvider();
      const { whereClause, params } = buildFilterWhere(filters);
      const { sortBy, sortOrder, limit, offset } = filters;

      const [[countRow]] = await pool.query(
        `SELECT COUNT(*) AS total FROM students ${whereClause}`,
        params
      );

      const [rows] = await pool.query(
        `SELECT id, roll_number, first_name, last_name, email, phone,
                DATE_FORMAT(date_of_birth, '%Y-%m-%d') AS date_of_birth,
                gender, department, course, semester, gpa, enrollment_status,
                address, guardian_name, guardian_phone,
                DATE_FORMAT(enrolled_at, '%Y-%m-%d') AS enrolled_at,
                created_at, updated_at
         FROM students
         ${whereClause}
         ORDER BY ${sortBy} ${sortOrder}, id DESC
         LIMIT ? OFFSET ?`,
        [...params, limit, offset]
      );

      const total = Number(countRow?.total || 0);
      return {
        students: rows,
        pagination: {
          total,
          page: filters.page,
          limit: filters.limit,
          totalPages: Math.max(1, Math.ceil(total / filters.limit))
        }
      };
    },

    async findAllForExport(filters) {
      const pool = poolProvider();
      const { whereClause, params } = buildFilterWhere(filters);
      const [rows] = await pool.query(
        `SELECT roll_number, first_name, last_name, email, phone,
                DATE_FORMAT(date_of_birth, '%Y-%m-%d') AS date_of_birth,
                gender, department, course, semester, gpa, enrollment_status,
                address, guardian_name, guardian_phone,
                DATE_FORMAT(enrolled_at, '%Y-%m-%d') AS enrolled_at
         FROM students
         ${whereClause}
         ORDER BY ${filters.sortBy} ${filters.sortOrder}, id DESC`,
        params
      );
      return rows;
    },

    async findById(id) {
      const pool = poolProvider();
      const [rows] = await pool.query(
        `SELECT id, roll_number, first_name, last_name, email, phone,
                DATE_FORMAT(date_of_birth, '%Y-%m-%d') AS date_of_birth,
                gender, department, course, semester, gpa, enrollment_status,
                address, guardian_name, guardian_phone,
                DATE_FORMAT(enrolled_at, '%Y-%m-%d') AS enrolled_at,
                created_at, updated_at
         FROM students
         WHERE id = ?`,
        [id]
      );
      return rows[0] || null;
    },

    async create(data) {
      const pool = poolProvider();
      const [result] = await pool.query(
        `INSERT INTO students (
          roll_number, first_name, last_name, email, phone, date_of_birth, gender,
          department, course, semester, gpa, enrollment_status, address,
          guardian_name, guardian_phone, enrolled_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          data.roll_number,
          data.first_name,
          data.last_name,
          data.email,
          data.phone,
          data.date_of_birth,
          data.gender,
          data.department,
          data.course,
          data.semester,
          data.gpa,
          data.enrollment_status,
          data.address,
          data.guardian_name,
          data.guardian_phone,
          data.enrolled_at
        ]
      );
      return this.findById(result.insertId);
    },

    async update(id, data) {
      const pool = poolProvider();
      const fields = Object.keys(data);
      if (fields.length === 0) {
        return this.findById(id);
      }
      const setClause = fields.map((field) => `${field} = ?`).join(', ');
      const values = fields.map((field) => data[field]);

      const [result] = await pool.query(
        `UPDATE students SET ${setClause} WHERE id = ?`,
        [...values, id]
      );

      if (result.affectedRows === 0) {
        return null;
      }
      return this.findById(id);
    },

    async remove(id) {
      const pool = poolProvider();
      const [result] = await pool.query('DELETE FROM students WHERE id = ?', [id]);
      return result.affectedRows > 0;
    },

    async getStats() {
      const pool = poolProvider();
      const [[summary]] = await pool.query(
        `SELECT
           COUNT(*) AS totalStudents,
           SUM(CASE WHEN enrollment_status = 'Active' THEN 1 ELSE 0 END) AS activeStudents,
           SUM(CASE WHEN enrollment_status = 'Graduated' THEN 1 ELSE 0 END) AS graduatedStudents,
           SUM(CASE WHEN enrollment_status = 'Inactive' THEN 1 ELSE 0 END) AS inactiveStudents,
           SUM(CASE WHEN enrollment_status = 'Suspended' THEN 1 ELSE 0 END) AS suspendedStudents,
           ROUND(AVG(gpa), 2) AS averageGpa,
           COUNT(DISTINCT department) AS totalDepartments
         FROM students`
      );

      const [departments] = await pool.query(
        `SELECT department, COUNT(*) AS count, ROUND(AVG(gpa), 2) AS avgGpa
         FROM students
         GROUP BY department
         ORDER BY count DESC, department ASC`
      );

      return {
        totalStudents: Number(summary?.totalStudents || 0),
        activeStudents: Number(summary?.activeStudents || 0),
        graduatedStudents: Number(summary?.graduatedStudents || 0),
        inactiveStudents: Number(summary?.inactiveStudents || 0),
        suspendedStudents: Number(summary?.suspendedStudents || 0),
        averageGpa: summary?.averageGpa !== null ? Number(summary.averageGpa) : 0,
        totalDepartments: Number(summary?.totalDepartments || 0),
        departments
      };
    }
  };
}
