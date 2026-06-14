const mongoose = require('mongoose');

const moduleSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  content: {
    type: String,
    required: true,
  },
  videoUrl: {
    type: String,
    default: '',
  },
  duration: {
    type: String, // e.g. "30 mins", "1 hour"
    default: '',
  }
});

const courseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Course title is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Course description is required'],
    },
    instructor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    modules: [moduleSchema],
    enrolledStudents: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      }
    ],
    // Tracking module progress for each student enrolled
    progress: [
      {
        student: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
          required: true,
        },
        completedModules: [
          {
            type: mongoose.Schema.Types.ObjectId, // Refers to the _id of moduleSchema
          }
        ]
      }
    ]
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Course', courseSchema);
