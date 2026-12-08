import assert from 'node:assert/strict';
import test from 'node:test';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { parseListQuery, validateStudentPayload } from '../src/validators/studentValidator.js';

function createInMemoryStudentModel(initialRows = []) {
  let nextId = initialRows.length + 1;
  const rows = initialRows.map((row, index) => ({
    id: index + 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    ...row
  }));

  return {
    async findAll(filters) {
      let filtered = [...rows];

      if (filters.search) {
        const q = filters.search.toLowerCase();
        filtered = filtered.filter((s) =>
          [
            s.roll_number,
            s.first_name,
            s.last_name,
            `${s.first_name} ${s.last_name}`,
            s.email,
            s.course,
            s.department
          ]
            .filter(Boolean)
            .some((field) => String(field).toLowerCase().includes(q))
        );
      }

      if (filters.department && filters.department !== 'All') {
        filtered = filtered.filter((s) => s.department === filters.department);
      }

      if (filters.status && filters.status !== 'All') {
        filtered = filtered.filter((s) => s.enrollment_status === filters.status);
      }

      if (filters.semester) {
        filtered = filtered.filter((s) => Number(s.semester) === filters.semester);
      }

      const total = filtered.length;
      const paged = filtered.slice(filters.offset, filters.offset + filters.limit);

      return {
        students: paged,
        pagination: {
          total,
          page: filters.page,
          limit: filters.limit,
          totalPages: Math.max(1, Math.ceil(total / filters.limit))
        }
      };
    },

    async findAllForExport(filters) {
      const res = await this.findAll({ ...filters, offset: 0, limit: 1000 });
      return res.students;
    },

    async findById(id) {
      return rows.find((s) => s.id === id) || null;
    },

    async create(data) {
      if (rows.some((s) => s.roll_number === data.roll_number)) {
        const err = new Error('Duplicate entry');
        err.code = 'ER_DUP_ENTRY';
        err.sqlMessage = "Duplicate entry for key 'students.roll_number'";
        throw err;
      }
      if (rows.some((s) => s.email === data.email)) {
        const err = new Error('Duplicate entry');
        err.code = 'ER_DUP_ENTRY';
        err.sqlMessage = "Duplicate entry for key 'students.email'";
        throw err;
      }

      const created = {
        id: nextId++,
        ...data,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      rows.push(created);
      return created;
    },

    async update(id, data) {
      const idx = rows.findIndex((s) => s.id === id);
      if (idx === -1) return null;
      rows[idx] = {
        ...rows[idx],
        ...data,
        updated_at: new Date().toISOString()
      };
      return rows[idx];
    },

    async remove(id) {
      const idx = rows.findIndex((s) => s.id === id);
      if (idx === -1) return false;
      rows.splice(idx, 1);
      return true;
    },

    async getStats() {
      const totalStudents = rows.length;
      const activeStudents = rows.filter((s) => s.enrollment_status === 'Active').length;
      const graduatedStudents = rows.filter((s) => s.enrollment_status === 'Graduated').length;
      const inactiveStudents = rows.filter((s) => s.enrollment_status === 'Inactive').length;
      const suspendedStudents = rows.filter((s) => s.enrollment_status === 'Suspended').length;
      const gpas = rows.map((s) => s.gpa).filter((g) => g !== null && g !== undefined);
      const averageGpa = gpas.length
        ? Number((gpas.reduce((a, b) => a + Number(b), 0) / gpas.length).toFixed(2))
        : 0;

      const deptMap = new Map();
      for (const s of rows) {
        deptMap.set(s.department, (deptMap.get(s.department) || 0) + 1);
      }

      return {
        totalStudents,
        activeStudents,
        graduatedStudents,
        inactiveStudents,
        suspendedStudents,
        averageGpa,
        totalDepartments: deptMap.size,
        departments: Array.from(deptMap.entries()).map(([department, count]) => ({
          department,
          count
        }))
      };
    }
  };
}

const SEED_DATA = [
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
    address: 'Bengaluru',
    guardian_name: 'Rajesh Sharma',
    guardian_phone: '+91-9876501122',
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
    enrollment_status: 'Graduated',
    address: 'Jaipur',
    guardian_name: 'Anita Verma',
    guardian_phone: '+91-9712304455',
    enrolled_at: '2021-08-05'
  }
];

test('validateStudentPayload validates required fields and normalizes values', () => {
  const invalid = validateStudentPayload({});
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.some((e) => e.field === 'roll_number'));
  assert.ok(invalid.errors.some((e) => e.field === 'email'));

  const valid = validateStudentPayload({
    roll_number: ' cs2025099 ',
    first_name: 'Neha',
    last_name: 'Gupta',
    email: 'NEHA@CAMPUS.EDU',
    department: 'Computer Science',
    course: 'B.Tech CS',
    semester: '4',
    gpa: '3.9'
  });

  assert.equal(valid.valid, true);
  assert.equal(valid.data.roll_number, 'CS2025099');
  assert.equal(valid.data.email, 'neha@campus.edu');
  assert.equal(valid.data.semester, 4);
  assert.equal(valid.data.gpa, 3.9);
});

test('parseListQuery applies safe defaults and bounds', () => {
  const parsed = parseListQuery({ page: '-2', limit: '500', sortBy: 'gpa', sortOrder: 'asc' });
  assert.equal(parsed.page, 1);
  assert.equal(parsed.limit, 100);
  assert.equal(parsed.sortBy, 'gpa');
  assert.equal(parsed.sortOrder, 'ASC');
});

test('GET /api/health returns database health status', async () => {
  const model = createInMemoryStudentModel(SEED_DATA);
  const app = createApp({
    studentModel: model,
    healthCheck: async () => ({ connected: true, database: 'student_management_db' })
  });

  const res = await request(app).get('/api/health');
  assert.equal(res.status, 200);
  assert.equal(res.body.success, true);
  assert.equal(res.body.database.connected, true);
});

test('Full CRUD lifecycle, search, filtering, stats, and CSV export work end-to-end', async () => {
  const model = createInMemoryStudentModel(SEED_DATA);
  const app = createApp({
    studentModel: model,
    healthCheck: async () => ({ connected: true, database: 'student_management_db' })
  });

  // Search by name
  const searchRes = await request(app).get('/api/students?search=Aarav');
  assert.equal(searchRes.status, 200);
  assert.equal(searchRes.body.data.length, 1);
  assert.equal(searchRes.body.data[0].roll_number, 'CS2024001');

  // Filter by department
  const deptRes = await request(app).get('/api/students?department=Electronics');
  assert.equal(deptRes.status, 200);
  assert.equal(deptRes.body.data.length, 1);
  assert.equal(deptRes.body.data[0].first_name, 'Rohan');

  // Create new student
  const createRes = await request(app).post('/api/students').send({
    roll_number: 'IT2025010',
    first_name: 'Neha',
    last_name: 'Kapoor',
    email: 'neha.kapoor@campus.edu',
    department: 'Information Tech',
    course: 'B.Tech IT',
    semester: 2,
    gpa: 3.75,
    enrollment_status: 'Active'
  });
  assert.equal(createRes.status, 201);
  const createdId = createRes.body.data.id;

  // Duplicate roll number returns 409
  const dupRes = await request(app).post('/api/students').send({
    roll_number: 'IT2025010',
    first_name: 'Other',
    last_name: 'Person',
    email: 'other@campus.edu',
    department: 'Information Tech',
    course: 'B.Tech IT',
    semester: 2
  });
  assert.equal(dupRes.status, 409);

  // Get by ID
  const getRes = await request(app).get(`/api/students/${createdId}`);
  assert.equal(getRes.status, 200);
  assert.equal(getRes.body.data.email, 'neha.kapoor@campus.edu');

  // Update student
  const updateRes = await request(app).put(`/api/students/${createdId}`).send({
    gpa: 3.95,
    semester: 3
  });
  assert.equal(updateRes.status, 200);
  assert.equal(updateRes.body.data.gpa, 3.95);
  assert.equal(updateRes.body.data.semester, 3);

  // Stats
  const statsRes = await request(app).get('/api/students/stats');
  assert.equal(statsRes.status, 200);
  assert.equal(statsRes.body.data.totalStudents, 3);
  assert.equal(statsRes.body.data.activeStudents, 2);

  // CSV Export
  const csvRes = await request(app).get('/api/students/export');
  assert.equal(csvRes.status, 200);
  assert.match(csvRes.headers['content-type'], /text\/csv/);
  assert.match(csvRes.text, /IT2025010/);

  // Delete student
  const delRes = await request(app).delete(`/api/students/${createdId}`);
  assert.equal(delRes.status, 200);

  const missingRes = await request(app).get(`/api/students/${createdId}`);
  assert.equal(missingRes.status, 404);
});
