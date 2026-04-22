const express = require('express');
const router = express.Router();
const Message = require('../models/Message');
const Project = require('../models/Project');

router.get('/:projectId', async (req, res) => {
  try {
    const messages = await Message.find({ projectId: req.params.projectId })
      .sort({ createdAt: 1 })
      .limit(200);
    res.json({ messages });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/:projectId', async (req, res) => {
  try {
    const { senderId, senderName, senderRole, text } = req.body;
    if (!senderId || !senderName || !senderRole || !text)
      return res.status(400).json({ error: 'All fields required' });

    const project = await Project.findById(req.params.projectId);
    if (!project) return res.status(404).json({ error: 'Project not found' });

    const isVendor = project.vendor.toString() === senderId;
    const isDeveloper = project.assignedDeveloper?.toString() === senderId;
    if (!isVendor && !isDeveloper)
      return res.status(403).json({ error: 'Not authorized' });

    const message = new Message({ projectId: req.params.projectId, senderId, senderName, senderRole, text });
    await message.save();
    res.status(201).json({ message });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;