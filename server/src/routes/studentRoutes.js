import { Router } from 'express';

export function createStudentRouter(controller) {
  const router = Router();

  router.get('/stats', controller.getStudentStats);
  router.get('/export', controller.exportStudentsCsv);
  router.get('/', controller.listStudents);
  router.get('/:id', controller.getStudentById);
  router.post('/', controller.createStudent);
  router.put('/:id', controller.updateStudent);
  router.delete('/:id', controller.deleteStudent);

  return router;
}
