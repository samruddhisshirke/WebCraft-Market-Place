const express = require('express');
const router = express.Router();
const Project = require('../models/Project');
const User = require('../models/User');

// Get developer's accepted projects
router.get('/:developerId/projects', async (req, res) => {
  try {
    const projects = await Project.find({ assignedDeveloper: req.params.developerId })
      .populate('vendor', 'name email')
      .sort({ assignedAt: -1 });
    res.json({ projects });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get developer profile with stats
router.get('/:developerId/profile', async (req, res) => {
  try {
    const user = await User.findById(req.params.developerId).select('-password');
    if (!user || user.role !== 'developer') {
      return res.status(404).json({ error: 'Developer not found' });
    }

    const acceptedProjects = await Project.find({ assignedDeveloper: req.params.developerId })
      .populate('vendor', 'name email')
      .sort({ assignedAt: -1 });

    res.json({
      developer: user,
      projects: acceptedProjects,
      stats: {
        total: acceptedProjects.length,
        assigned: acceptedProjects.filter(p => p.status === 'assigned').length,
        completed: acceptedProjects.filter(p => p.status === 'completed').length
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
