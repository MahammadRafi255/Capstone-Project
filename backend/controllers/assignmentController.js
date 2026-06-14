const Assignment = require('../models/Assignment');
const Submission = require('../models/Submission');
const Course = require('../models/Course');

// @desc    Create a new assignment
// @route   POST /api/assignments
// @access  Private (Trainer/Admin)
const createAssignment = async (req, res, next) => {
  try {
    const { title, description, courseId, dueDate, maxMarks } = req.body;

    const course = await Course.findById(courseId);
    if (!course) {
      res.status(404);
      throw new Error('Course not found');
    }

    if (course.instructor.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      res.status(403);
      throw new Error('Not authorized to create assignments for this course');
    }

    const assignment = new Assignment({
      title,
      description,
      course: courseId,
      dueDate,
      maxMarks: maxMarks || 100,
      createdBy: req.user._id,
    });

    const createdAssignment = await assignment.save();
    res.status(201).json(createdAssignment);
  } catch (error) {
    next(error);
  }
};

// @desc    Get assignments for a course
// @route   GET /api/assignments/course/:courseId
// @access  Private
const getAssignmentsByCourse = async (req, res, next) => {
  try {
    const assignments = await Assignment.find({ course: req.params.courseId }).populate('createdBy', 'name email');
    
    if (req.user.role === 'student') {
      const submissions = await Submission.find({ student: req.user._id });
      const submissionMap = {};
      submissions.forEach(sub => {
        submissionMap[sub.assignment.toString()] = sub;
      });

      const updatedAssignments = assignments.map(assign => {
        const doc = assign.toObject();
        doc.submission = submissionMap[assign._id.toString()] || null;
        return doc;
      });

      return res.json(updatedAssignments);
    }

    res.json(assignments);
  } catch (error) {
    next(error);
  }
};

// @desc    Submit an assignment
// @route   POST /api/assignments/:id/submit
// @access  Private (Student)
const submitAssignment = async (req, res, next) => {
  try {
    const { submissionText, submissionLink } = req.body;
    const assignmentId = req.params.id;

    const assignment = await Assignment.findById(assignmentId);
    if (!assignment) {
      res.status(404);
      throw new Error('Assignment not found');
    }

    const course = await Course.findById(assignment.course);
    if (!course || !course.enrolledStudents.includes(req.user._id)) {
      res.status(403);
      throw new Error('You must be enrolled in the course to submit assignments');
    }

    let submission = await Submission.findOne({
      assignment: assignmentId,
      student: req.user._id,
    });

    if (submission) {
      if (submission.status === 'graded') {
        res.status(400);
        throw new Error('Cannot edit submission. Already graded.');
      }
      submission.submissionText = submissionText || submission.submissionText;
      submission.submissionLink = submissionLink || submission.submissionLink;
      submission.submittedAt = Date.now();
      await submission.save();
    } else {
      submission = new Submission({
        assignment: assignmentId,
        student: req.user._id,
        submissionText,
        submissionLink,
      });
      await submission.save();
    }

    res.json({ message: 'Assignment submitted successfully', submission });
  } catch (error) {
    next(error);
  }
};

// @desc    Get submissions for an assignment
// @route   GET /api/assignments/:id/submissions
// @access  Private (Trainer/Admin)
const getAssignmentSubmissions = async (req, res, next) => {
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) {
      res.status(404);
      throw new Error('Assignment not found');
    }

    const submissions = await Submission.find({ assignment: req.params.id })
      .populate('student', 'name email profile')
      .sort('-submittedAt');

    res.json(submissions);
  } catch (error) {
    next(error);
  }
};

// @desc    Grade a submission
// @route   PUT /api/assignments/submissions/:submissionId/grade
// @access  Private (Trainer/Admin)
const gradeSubmission = async (req, res, next) => {
  try {
    const { marksObtained, feedback } = req.body;
    const submission = await Submission.findById(req.params.submissionId).populate('assignment');

    if (!submission) {
      res.status(404);
      throw new Error('Submission not found');
    }

    const course = await Course.findById(submission.assignment.course);
    if (course.instructor.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      res.status(403);
      throw new Error('Not authorized to grade this submission');
    }

    if (marksObtained > submission.assignment.maxMarks) {
      res.status(400);
      throw new Error(`Marks cannot exceed maximum marks of ${submission.assignment.maxMarks}`);
    }

    submission.marksObtained = marksObtained;
    submission.feedback = feedback || '';
    submission.status = 'graded';

    await submission.save();
    res.json({ message: 'Submission graded successfully', submission });
  } catch (error) {
    next(error);
  }
};

// @desc    Get student's own submissions
// @route   GET /api/assignments/student/submissions
// @access  Private (Student)
const getStudentSubmissions = async (req, res, next) => {
  try {
    const submissions = await Submission.find({ student: req.user._id })
      .populate({
        path: 'assignment',
        select: 'title maxMarks dueDate course',
        populate: {
          path: 'course',
          select: 'title'
        }
      });
    res.json(submissions);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createAssignment,
  getAssignmentsByCourse,
  submitAssignment,
  getAssignmentSubmissions,
  gradeSubmission,
  getStudentSubmissions,
};
