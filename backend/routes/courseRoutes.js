const express = require('express');
const router = express.Router();
const {
  getCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
  enrollInCourse,
  toggleModuleProgress,
} = require('../controllers/courseController');
const { protect, authorize } = require('../middleware/authMiddleware');

router
  .route('/')
  .get(protect, getCourses)
  .post(protect, authorize('trainer', 'admin'), createCourse);

router
  .route('/:id')
  .get(protect, getCourseById)
  .put(protect, authorize('trainer', 'admin'), updateCourse)
  .delete(protect, authorize('trainer', 'admin'), deleteCourse);

router.post('/:id/enroll', protect, authorize('student'), enrollInCourse);
router.post('/:id/module/:moduleId/toggle', protect, authorize('student'), toggleModuleProgress);

module.exports = router;
