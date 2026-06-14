const express = require('express');
const router = express.Router();
const {
  getJobs,
  getJobById,
  createJob,
  updateJob,
  deleteJob,
  applyForJob,
  getJobApplications,
  updateApplicationStatus,
  getStudentApplications,
} = require('../controllers/jobController');
const { protect, authorize } = require('../middleware/authMiddleware');

router
  .route('/')
  .get(protect, getJobs)
  .post(protect, authorize('trainer', 'admin'), createJob);

router.get('/student/applications', protect, authorize('student'), getStudentApplications);

router
  .route('/:id')
  .get(protect, getJobById)
  .put(protect, authorize('trainer', 'admin'), updateJob)
  .delete(protect, authorize('trainer', 'admin'), deleteJob);

router.post('/:id/apply', protect, authorize('student'), applyForJob);
router.get('/:id/applications', protect, authorize('trainer', 'admin'), getJobApplications);
router.put('/applications/:applicationId/status', protect, authorize('trainer', 'admin'), updateApplicationStatus);

module.exports = router;
