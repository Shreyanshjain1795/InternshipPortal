const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  title: { type: String, required: true },
  company: { type: String, required: true },
  location: { type: String, required: true },
  description: { type: String, required: true },
  requirements: { type: String },
  salary: { type: String },
  type: { type: String, enum: ['internship', 'full-time', 'part-time'], default: 'internship' },
  recruiter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  isOpen: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Job', jobSchema);
