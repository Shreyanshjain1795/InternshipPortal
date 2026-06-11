const router = require('express').Router();
const Application = require('../models/Application');
const { auth, role } = require('../middleware/auth');

// Student: apply for a job
router.post('/', auth, role('student'), async (req, res) => {
  try {
    const app = await Application.create({ ...req.body, student: req.user.id });
    res.status(201).json(app);
  } catch (err) {
    if (err.code === 11000) return res.status(400).json({ message: 'Already applied to this job' });
    res.status(500).json({ message: err.message });
  }
});

// Student: get own applications
router.get('/mine', auth, role('student'), async (req, res) => {
  try {
    const apps = await Application.find({ student: req.user.id })
      .populate('job', 'title company location type')
      .sort('-createdAt');
    res.json(apps);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Recruiter: get applications for a job
router.get('/job/:jobId', auth, role('recruiter'), async (req, res) => {
  try {
    const apps = await Application.find({ job: req.params.jobId })
      .populate('student', 'name email')
      .sort('-createdAt');
    res.json(apps);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Recruiter: update application status
router.put('/:id/status', auth, role('recruiter'), async (req, res) => {
  try {
    const app = await Application.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    );
    if (!app) return res.status(404).json({ message: 'Application not found' });
    res.json(app);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
