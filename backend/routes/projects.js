const express = require('express');
const router = express.Router();
const Project = require('../models/Project');

// Get all projects
router.get('/', async (req, res) => {
  try {
    const { status, search } = req.query;
    let query = {};

    if (status) query.status = status;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const projects = await Project.find(query)
      .populate('vendor', 'name email phone')
      .populate('assignedDeveloper', 'name email phone')
      .sort({ createdAt: -1 });

    res.json({ projects });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get single project
router.get('/:id', async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('vendor', 'name email phone')
      .populate('assignedDeveloper', 'name email phone');
    if (!project) return res.status(404).json({ error: 'Project not found' });
    res.json({ project });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create project (vendor only)
router.post('/', async (req, res) => {
  try {
    const { title, description, features, budget, timeline, vendorId } = req.body;

    if (!title || !description || !vendorId) {
      return res.status(400).json({ error: 'Title, description, and vendorId are required' });
    }

    const project = new Project({
      title,
      description,
      features: features || [],
      budget: budget || 'Negotiable',
      timeline: timeline || 'Flexible',
      vendor: vendorId
    });

    await project.save();
    await project.populate('vendor', 'name email phone');

    res.status(201).json({ message: 'Project created successfully', project });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get vendor's projects
router.get('/vendor/:vendorId', async (req, res) => {
  try {
    const projects = await Project.find({ vendor: req.params.vendorId })
      .populate('assignedDeveloper', 'name email phone')
      .sort({ createdAt: -1 });
    res.json({ projects });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Accept project (developer)
router.put('/:id/accept', async (req, res) => {
  try {
    const { developerId } = req.body;

    if (!developerId) {
      return res.status(400).json({ error: 'developerId is required' });
    }

    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ error: 'Project not found' });

    if (project.status !== 'open') {
      return res.status(400).json({ error: 'Project is no longer available' });
    }

    project.status = 'assigned';
    project.assignedDeveloper = developerId;
    project.assignedAt = new Date();
    await project.save();

    await project.populate('vendor', 'name email phone');
    await project.populate('assignedDeveloper', 'name email phone');

    res.json({ message: 'Project accepted successfully', project });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update project status (assigned developer only)
const STATUS_ORDER = ['open', 'assigned', 'in_progress', 'deployment', 'completed'];

router.put('/:id/status', async (req, res) => {
  try {
    const { developerId, status } = req.body;

    if (!developerId || !status) {
      return res.status(400).json({ error: 'developerId and status are required' });
    }

    if (!STATUS_ORDER.includes(status)) {
      return res.status(400).json({ error: 'Invalid status value' });
    }

    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ error: 'Project not found' });

    if (!project.assignedDeveloper || project.assignedDeveloper.toString() !== developerId) {
      return res.status(403).json({ error: 'Only the assigned developer can update status' });
    }

    const currentIndex = STATUS_ORDER.indexOf(project.status);
    const newIndex = STATUS_ORDER.indexOf(status);

    if (newIndex <= currentIndex) {
      return res.status(400).json({ error: 'Status can only move forward' });
    }

    project.status = status;
    project.statusUpdatedAt = new Date();
    await project.save();

    await project.populate('vendor', 'name email phone');
    await project.populate('assignedDeveloper', 'name email phone');

    res.json({ message: 'Status updated successfully', project });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete project (vendor only)
router.delete('/:id', async (req, res) => {
  try {
    const { vendorId } = req.body;
    const project = await Project.findOne({ _id: req.params.id, vendor: vendorId });
    if (!project) return res.status(404).json({ error: 'Project not found or unauthorized' });
    if (project.status !== 'open') {
      return res.status(400).json({ error: 'Cannot delete an assigned project' });
    }
    await Project.findByIdAndDelete(req.params.id);
    res.json({ message: 'Project deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;