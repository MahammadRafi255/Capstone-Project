const User = require('../models/User');
const Course = require('../models/Course');
const Assignment = require('../models/Assignment');
const Submission = require('../models/Submission');
const Job = require('../models/Job');
const Application = require('../models/Application');

// @desc    Get dashboard metrics based on user role
// @route   GET /api/dashboard
// @access  Private
const getDashboardStats = async (req, res, next) => {
  try {
    const role = req.user.role;

    if (role === 'admin') {
      const totalStudents = await User.countDocuments({ role: 'student' });
      const totalTrainers = await User.countDocuments({ role: 'trainer' });
      const totalCourses = await Course.countDocuments({});
      const totalJobs = await Job.countDocuments({});
      const totalApplications = await Application.countDocuments({});
      
      const shortlistedCount = await Application.countDocuments({ status: 'shortlisted' });
      const placementRate = totalApplications > 0 
        ? Math.round((shortlistedCount / totalApplications) * 100) 
        : 0;

      const recentJobs = await Job.find({}).sort('-createdAt').limit(5);
      const recentUsers = await User.find({}).select('name email role createdAt').sort('-createdAt').limit(5);

      return res.json({
        role,
        stats: {
          totalStudents,
          totalTrainers,
          totalCourses,
          totalJobs,
          totalApplications,
          placementRate,
        },
        recentJobs,
        recentUsers,
      });
    }

    if (role === 'trainer') {
      const myCoursesCount = await Course.countDocuments({ instructor: req.user._id });
      const myAssignmentsCount = await Assignment.countDocuments({ createdBy: req.user._id });
      
      const myAssignments = await Assignment.find({ createdBy: req.user._id }).select('_id');
      const assignmentIds = myAssignments.map(a => a._id);

      const totalSubmissionsPending = await Submission.countDocuments({
        assignment: { $in: assignmentIds },
        status: 'pending',
      });

      const totalSubmissionsGraded = await Submission.countDocuments({
        assignment: { $in: assignmentIds },
        status: 'graded',
      });

      const recentSubmissions = await Submission.find({ assignment: { $in: assignmentIds } })
        .populate('student', 'name email')
        .populate('assignment', 'title maxMarks')
        .sort('-submittedAt')
        .limit(5);

      return res.json({
        role,
        stats: {
          myCoursesCount,
          myAssignmentsCount,
          totalSubmissionsPending,
          totalSubmissionsGraded,
        },
        recentSubmissions,
      });
    }

    if (role === 'student') {
      const enrolledCourses = await Course.find({ enrolledStudents: req.user._id });
      const enrolledCoursesCount = enrolledCourses.length;

      let totalProgressSum = 0;
      enrolledCourses.forEach(course => {
        const studentProgObj = course.progress.find(p => p.student.toString() === req.user._id.toString());
        const totalModules = course.modules.length;
        if (totalModules > 0 && studentProgObj) {
          const completed = studentProgObj.completedModules.length;
          totalProgressSum += (completed / totalModules) * 100;
        }
      });
      const averageProgress = enrolledCoursesCount > 0 
        ? Math.round(totalProgressSum / enrolledCoursesCount) 
        : 0;

      const courseIds = enrolledCourses.map(c => c._id);
      const totalAssignments = await Assignment.countDocuments({ course: { $in: courseIds } });
      const submissionsCount = await Submission.countDocuments({ student: req.user._id });
      const pendingAssignmentsCount = totalAssignments - submissionsCount;
      const jobApplicationsCount = await Application.countDocuments({ student: req.user._id });

      const recentApplications = await Application.find({ student: req.user._id })
        .populate('job', 'title company status')
        .sort('-appliedAt')
        .limit(5);

      return res.json({
        role,
        stats: {
          enrolledCoursesCount,
          averageProgress,
          pendingAssignmentsCount,
          jobApplicationsCount,
        },
        recentApplications,
      });
    }

    res.status(400);
    throw new Error('Invalid user role');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardStats,
};
