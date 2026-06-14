const express = require('express');
const router = express.Router();
const {
  createAssignment,
  getAssignmentsByCourse,
  submitAssignment,
  getAssignmentSubmissions,
  gradeSubmission,
  getStudentSubmissions,
} = require('../controllers/assignmentController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/', protect, authorize('trainer', 'admin'), createAssignment);
router.get('/course/:courseId', protect, getAssignmentsByCourse);
router.post('/:id/submit', protect, authorize('student'), submitAssignment);
router.get('/:id/submissions', protect, authorize('trainer', 'admin'), getAssignmentSubmissions);
router.put('/submissions/:submissionId/grade', protect, authorize('trainer', 'admin'), gradeSubmission);
router.get('/student/submissions', protect, authorize('student'), getStudentSubmissions);

module.exports = router;
