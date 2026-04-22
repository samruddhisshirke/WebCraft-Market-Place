const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  features: [{
    type: String,
    enum: ['contact_form', 'gallery', 'online_store', 'blog']
  }],
  budget: { type: String, default: 'Negotiable' },
  timeline: { type: String, default: 'Flexible' },
  status: {
    type: String,
    enum: ['open', 'assigned', 'in_progress', 'deployment', 'completed'],
    default: 'open'
  },
  vendor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  assignedDeveloper: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  createdAt: { type: Date, default: Date.now },
  assignedAt: { type: Date, default: null },
  statusUpdatedAt: { type: Date, default: null }
});

module.exports = mongoose.model('Project', projectSchema);