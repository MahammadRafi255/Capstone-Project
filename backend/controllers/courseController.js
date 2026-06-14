const Course = require('../models/Course');

// @desc    Get all courses
// @route   GET /api/courses
// @access  Private
const getCourses = async (req, res, next) => {
  try {
    const courses = await Course.find({}).populate('instructor', 'name email');
    res.json(courses);
  } catch (error) {
    next(error);
  }
};

// @desc    Get single course details
// @route   GET /api/courses/:id
// @access  Private
const getCourseById = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id)
      .populate('instructor', 'name email')
      .populate('enrolledStudents', 'name email profile');

    if (course) {
      res.json(course);
    } else {
      res.status(404);
      throw new Error('Course not found');
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new course
// @route   POST /api/courses
// @access  Private (Trainer/Admin)
const createCourse = async (req, res, next) => {
  try {
    const { title, description, modules } = req.body;

    const course = new Course({
      title,
      description,
      instructor: req.user._id,
      modules: modules || [],
      enrolledStudents: [],
      progress: [],
    });

    const createdCourse = await course.save();
    res.status(201).json(createdCourse);
  } catch (error) {
    next(error);
  }
};

// @desc    Update course details
// @route   PUT /api/courses/:id
// @access  Private (Trainer/Admin)
const updateCourse = async (req, res, next) => {
  try {
    const { title, description, modules } = req.body;

    const course = await Course.findById(req.params.id);

    if (course) {
      // Check authorization
      if (course.instructor.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
        res.status(403);
        throw new Error('Not authorized to edit this course');
      }

      course.title = title || course.title;
      course.description = description || course.description;
      if (modules) course.modules = modules;

      const updatedCourse = await course.save();
      res.json(updatedCourse);
    } else {
      res.status(404);
      throw new Error('Course not found');
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a course
// @route   DELETE /api/courses/:id
// @access  Private (Trainer/Admin)
const deleteCourse = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);

    if (course) {
      // Check authorization
      if (course.instructor.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
        res.status(403);
        throw new Error('Not authorized to delete this course');
      }

      await Course.deleteOne({ _id: req.params.id });
      res.json({ message: 'Course removed successfully' });
    } else {
      res.status(404);
      throw new Error('Course not found');
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Enroll in a course
// @route   POST /api/courses/:id/enroll
// @access  Private (Student)
const enrollInCourse = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);

    if (course) {
      // Check if already enrolled
      if (course.enrolledStudents.includes(req.user._id)) {
        res.status(400);
        throw new Error('Already enrolled in this course');
      }

      course.enrolledStudents.push(req.user._id);
      
      // Initialize progress entry
      course.progress.push({
        student: req.user._id,
        completedModules: [],
      });

      await course.save();
      res.json({ message: 'Enrolled successfully', course });
    } else {
      res.status(404);
      throw new Error('Course not found');
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle progress of a module
// @route   POST /api/courses/:id/module/:moduleId/toggle
// @access  Private (Student)
const toggleModuleProgress = async (req, res, next) => {
  try {
    const { id, moduleId } = req.params;
    const course = await Course.findById(id);

    if (course) {
      let studentProgress = course.progress.find(
        (p) => p.student.toString() === req.user._id.toString()
      );

      if (!studentProgress) {
        if (!course.enrolledStudents.includes(req.user._id)) {
          res.status(400);
          throw new Error('You must enroll in this course first');
        }

        studentProgress = { student: req.user._id, completedModules: [] };
        course.progress.push(studentProgress);
        studentProgress = course.progress[course.progress.length - 1];
      }

      const index = studentProgress.completedModules.indexOf(moduleId);
      if (index > -1) {
        studentProgress.completedModules.splice(index, 1);
      } else {
        studentProgress.completedModules.push(moduleId);
      }

      await course.save();
      res.json({
        message: 'Progress updated successfully',
        completedModules: studentProgress.completedModules,
      });
    } else {
      res.status(404);
      throw new Error('Course not found');
    }
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
  enrollInCourse,
  toggleModuleProgress,
};
