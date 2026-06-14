const Job = require('../models/Job');
const Application = require('../models/Application');

// @desc    Get all jobs
// @route   GET /api/jobs
// @access  Private
const getJobs = async (req, res, next) => {
  try {
    const jobs = await Job.find({}).populate('postedBy', 'name email');
    res.json(jobs);
  } catch (error) {
    next(error);
  }
};

// @desc    Get single job by ID
// @route   GET /api/jobs/:id
// @access  Private
const getJobById = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id)
      .populate('postedBy', 'name email')
      .populate('applicants', 'name email profile');

    if (job) {
      res.json(job);
    } else {
      res.status(404);
      throw new Error('Job posting not found');
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Create a job posting
// @route   POST /api/jobs
// @access  Private (Admin/Trainer)
const createJob = async (req, res, next) => {
  try {
    const { title, company, description, requirements, location, salary, deadline } = req.body;

    const job = new Job({
      title,
      company,
      description,
      requirements: requirements || [],
      location,
      salary,
      deadline,
      postedBy: req.user._id,
      applicants: [],
    });

    const createdJob = await job.save();
    res.status(201).json(createdJob);
  } catch (error) {
    next(error);
  }
};

// @desc    Update a job posting
// @route   PUT /api/jobs/:id
// @access  Private (Admin/Trainer)
const updateJob = async (req, res, next) => {
  try {
    const { title, company, description, requirements, location, salary, deadline } = req.body;

    const job = await Job.findById(req.params.id);

    if (job) {
      if (job.postedBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
        res.status(403);
        throw new Error('Not authorized to update this job');
      }

      job.title = title || job.title;
      job.company = company || job.company;
      job.description = description || job.description;
      if (requirements) job.requirements = requirements;
      job.location = location || job.location;
      job.salary = salary || job.salary;
      job.deadline = deadline || job.deadline;

      const updatedJob = await job.save();
      res.json(updatedJob);
    } else {
      res.status(404);
      throw new Error('Job not found');
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a job posting
// @route   DELETE /api/jobs/:id
// @access  Private (Admin/Trainer)
const deleteJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);

    if (job) {
      if (job.postedBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
        res.status(403);
        throw new Error('Not authorized to delete this job');
      }

      await Application.deleteMany({ job: req.params.id });
      await Job.deleteOne({ _id: req.params.id });
      res.json({ message: 'Job posting deleted successfully' });
    } else {
      res.status(404);
      throw new Error('Job not found');
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Apply for a job
// @route   POST /api/jobs/:id/apply
// @access  Private (Student)
const applyForJob = async (req, res, next) => {
  try {
    const { resumeUrl, coverLetter } = req.body;
    const jobId = req.params.id;

    const job = await Job.findById(jobId);
    if (!job) {
      res.status(404);
      throw new Error('Job not found');
    }

    const alreadyApplied = await Application.findOne({
      job: jobId,
      student: req.user._id,
    });

    if (alreadyApplied) {
      res.status(400);
      throw new Error('You have already applied for this job');
    }

    if (new Date(job.deadline) < new Date()) {
      res.status(400);
      throw new Error('Application deadline has passed');
    }

    const finalResumeUrl = resumeUrl || req.user.profile.resumeUrl;
    if (!finalResumeUrl) {
      res.status(400);
      throw new Error('Resume URL is required. Please update your profile or provide a link.');
    }

    const application = new Application({
      job: jobId,
      student: req.user._id,
      resumeUrl: finalResumeUrl,
      coverLetter: coverLetter || '',
    });

    await application.save();

    job.applicants.push(req.user._id);
    await job.save();

    res.status(201).json({ message: 'Application submitted successfully', application });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all applications for a specific job
// @route   GET /api/jobs/:id/applications
// @access  Private (Admin/Trainer)
const getJobApplications = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      res.status(404);
      throw new Error('Job not found');
    }

    const applications = await Application.find({ job: req.params.id })
      .populate('student', 'name email profile')
      .sort('-appliedAt');

    res.json(applications);
  } catch (error) {
    next(error);
  }
};

// @desc    Update application status
// @route   PUT /api/jobs/applications/:applicationId/status
// @access  Private (Admin/Trainer)
const updateApplicationStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const application = await Application.findById(req.params.applicationId).populate('job');

    if (!application) {
      res.status(404);
      throw new Error('Application not found');
    }

    if (application.job.postedBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      res.status(403);
      throw new Error('Not authorized to update status for this job application');
    }

    application.status = status;
    await application.save();

    res.json({ message: 'Application status updated', application });
  } catch (error) {
    next(error);
  }
};

// @desc    Get student's own applications
// @route   GET /api/jobs/student/applications
// @access  Private (Student)
const getStudentApplications = async (req, res, next) => {
  try {
    const applications = await Application.find({ student: req.user._id })
      .populate('job', 'title company location salary deadline');
    res.json(applications);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getJobs,
  getJobById,
  createJob,
  updateJob,
  deleteJob,
  applyForJob,
  getJobApplications,
  updateApplicationStatus,
  getStudentApplications,
};
