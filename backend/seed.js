const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Course = require('./models/Course');
const Assignment = require('./models/Assignment');
const Submission = require('./models/Submission');
const Job = require('./models/Job');
const Application = require('./models/Application');

dotenv.config();

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/smart-learning-placement');
    console.log('MongoDB connected for seeding...');

    await User.deleteMany({});
    await Course.deleteMany({});
    await Assignment.deleteMany({});
    await Submission.deleteMany({});
    await Job.deleteMany({});
    await Application.deleteMany({});
    console.log('Database cleared.');

    // 1. Seed Users (passwords will be auto hashed by mongoose middleware)
    const admin = await User.create({
      name: 'Dr. Suresh Kumar',
      email: 'admin@institute.com',
      password: 'admin123',
      role: 'admin',
      profile: {
        bio: 'Placement & Academics Director',
        contactPhone: '+91 9876543210',
      }
    });

    const trainer = await User.create({
      name: 'Prof. Rajesh Sharma',
      email: 'trainer@institute.com',
      password: 'trainer123',
      role: 'trainer',
      profile: {
        bio: 'Senior Full Stack Web Developer & Trainer',
        skills: ['JavaScript', 'Node.js', 'React.js', 'MongoDB', 'Python'],
        education: 'M.Tech in Software Engineering',
        contactPhone: '+91 9876543211',
      }
    });

    const student = await User.create({
      name: 'Mohit Sharma',
      email: 'student@institute.com',
      password: 'student123',
      role: 'student',
      profile: {
        bio: 'Aspiring Web Developer | MCA Student',
        skills: ['HTML', 'CSS', 'JavaScript'],
        education: 'MCA, Batch of 2026',
        resumeUrl: 'https://github.com/mohit-sharma-portfolio',
        contactPhone: '+91 9876543212',
      }
    });

    console.log('Users seeded successfully!');

    // 2. Seed a Sample Course
    const course = await Course.create({
      title: 'MERN Stack Developer Bootcamp',
      description: 'A comprehensive program covering MongoDB, Express, React, and Node.js with production level deployment structures.',
      instructor: trainer._id,
      modules: [
        {
          title: 'Introduction to MongoDB & Schemas',
          content: 'Learn how to define document layouts, run CRUD operations, and write validations using Mongoose.',
          videoUrl: '#',
          duration: '45 mins'
        },
        {
          title: 'Building RESTful API Endpoints with Express',
          content: 'Understanding routers, middle-wares, parsing payloads, error catchers, and setting up CORS permissions.',
          videoUrl: '#',
          duration: '1 hour'
        },
        {
          title: 'Integrating React Components with API Services',
          content: 'Using Hooks (useEffect, useState), managing routes via React Router, and fetching state metrics through contexts.',
          videoUrl: '#',
          duration: '1 hr 15 mins'
        }
      ],
      enrolledStudents: [student._id],
      progress: [
        {
          student: student._id,
          completedModules: []
        }
      ]
    });

    console.log('Course seeded successfully!');

    // 3. Seed a Sample Assignment for the course
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 7);

    const assignment = await Assignment.create({
      title: 'Build CRUD API for E-commerce Cart',
      description: 'Create a backend node server displaying cart items, connecting endpoints to MongoDB, and validating schemas.',
      course: course._id,
      dueDate: dueDate,
      maxMarks: 100,
      createdBy: trainer._id
    });

    console.log('Assignment seeded successfully!');

    // 4. Seed a Sample Job Posting
    const deadlineDate = new Date();
    deadlineDate.setDate(deadlineDate.getDate() + 15);

    await Job.create({
      title: 'Associate Software Developer (MERN)',
      company: 'TCS Digital',
      description: 'Looking for a fresh software developer skilled in building Express backends and React web clients. Must be familiar with database schemas.',
      requirements: ['JavaScript', 'Express', 'React', 'Git'],
      location: 'Bangalore / Remote',
      salary: '7 - 10 LPA',
      deadline: deadlineDate,
      postedBy: admin._id,
      applicants: []
    });

    console.log('Job Opportunity seeded successfully!');

    console.log('Database Seeding Completed!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error.message);
    process.exit(1);
  }
};

seedData();
