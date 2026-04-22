const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  projectId:  { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  senderId:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  senderName: { type: String, required: true },
  senderRole: { type: String, enum: ['vendor', 'developer'], required: true },
  text:       { type: String, required: true, trim: true },
  createdAt:  { type: Date, default: Date.now }
});

module.exports = mongoose.model('Message', messageSchema);