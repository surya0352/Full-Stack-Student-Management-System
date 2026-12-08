import { parseListQuery, validateStudentPayload } from '../validators/studentValidator.js';

function csvEscape(value) {
  if (value === null || value === undefined) return '';
  let str = String(value);
  if (/^[=+\-@]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function parsePositiveId(rawId) {
  const id = Number.parseInt(rawId, 10);
  if (!Number.isInteger(id) || id <= 0 || String(id) !== String(rawId).trim()) {
    return null;
  }
  return id;
}

export function createStudentController(studentModel) {
  return {
    async listStudents(req, res, next) {
      try {
        const filters = parseListQuery(req.query);
        const result = await studentModel.findAll(filters);
        res.json({
          success: true,
          data: result.students,
          pagination: result.pagination
        });
      } catch (error) {
        next(error);
      }
    },

    async getStudentStats(req, res, next) {
      try {
        const stats = await studentModel.getStats();
        res.json({
          success: true,
          data: stats
        });
      } catch (error) {
        next(error);
      }
    },

    async exportStudentsCsv(req, res, next) {
      try {
        const filters = parseListQuery(req.query);
        const rows = await studentModel.findAllForExport(filters);

        const headers = [
          'Roll Number',
          'First Name',
          'Last Name',
          'Email',
          'Phone',
          'Date of Birth',
          'Gender',
          'Department',
          'Course',
          'Semester',
          'GPA',
          'Status',
          'Address',
          'Guardian Name',
          'Guardian Phone',
          'Enrolled At'
        ];

        const keys = [
          'roll_number',
          'first_name',
          'last_name',
          'email',
          'phone',
          'date_of_birth',
          'gender',
          'department',
          'course',
          'semester',
          'gpa',
          'enrollment_status',
          'address',
          'guardian_name',
          'guardian_phone',
          'enrolled_at'
        ];

        const lines = [
          headers.map(csvEscape).join(','),
          ...rows.map((row) => keys.map((key) => csvEscape(row[key])).join(','))
        ];

        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', 'attachment; filename="students-export.csv"');
        res.send(lines.join('\n'));
      } catch (error) {
        next(error);
      }
    },

    async getStudentById(req, res, next) {
      try {
        const id = parsePositiveId(req.params.id);
        if (!id) {
          return res.status(400).json({
            success: false,
            message: 'Invalid student ID.'
          });
        }

        const student = await studentModel.findById(id);
        if (!student) {
          return res.status(404).json({
            success: false,
            message: 'Student not found.'
          });
        }

        return res.json({
          success: true,
          data: student
        });
      } catch (error) {
        return next(error);
      }
    },

    async createStudent(req, res, next) {
      try {
        const validation = validateStudentPayload(req.body, { partial: false });
        if (!validation.valid) {
          return res.status(400).json({
            success: false,
            message: 'Validation failed.',
            errors: validation.errors
          });
        }

        const created = await studentModel.create(validation.data);
        return res.status(201).json({
          success: true,
          message: 'Student created successfully.',
          data: created
        });
      } catch (error) {
        return next(error);
      }
    },

    async updateStudent(req, res, next) {
      try {
        const id = parsePositiveId(req.params.id);
        if (!id) {
          return res.status(400).json({
            success: false,
            message: 'Invalid student ID.'
          });
        }

        const validation = validateStudentPayload(req.body, { partial: true });
        if (!validation.valid) {
          return res.status(400).json({
            success: false,
            message: 'Validation failed.',
            errors: validation.errors
          });
        }

        const updated = await studentModel.update(id, validation.data);
        if (!updated) {
          return res.status(404).json({
            success: false,
            message: 'Student not found.'
          });
        }

        return res.json({
          success: true,
          message: 'Student updated successfully.',
          data: updated
        });
      } catch (error) {
        return next(error);
      }
    },

    async deleteStudent(req, res, next) {
      try {
        const id = parsePositiveId(req.params.id);
        if (!id) {
          return res.status(400).json({
            success: false,
            message: 'Invalid student ID.'
          });
        }

        const deleted = await studentModel.remove(id);
        if (!deleted) {
          return res.status(404).json({
            success: false,
            message: 'Student not found.'
          });
        }

        return res.json({
          success: true,
          message: 'Student deleted successfully.'
        });
      } catch (error) {
        return next(error);
      }
    }
  };
}
