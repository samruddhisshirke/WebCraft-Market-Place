const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const projectRoutes = require('./routes/projects');
const developerRoutes = require('./routes/developer');
const chatRoutes = require('./routes/chat');
const Message = require('./models/Message');
const Project = require('./models/Project');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*', methods: ['GET', 'POST'] }
});

app.use(cors());
app.use(express.json());

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/website_marketplace';
mongoose.connect(MONGO_URI)
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => console.error('❌ MongoDB error:', err));

app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/developer', developerRoutes);
app.use('/api/chat', chatRoutes);

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

// Socket.IO
io.on('connection', (socket) => {
  socket.on('join_room', (projectId) => {
    socket.join(projectId);
  });

  socket.on('send_message', async (data) => {
    try {
      const { projectId, senderId, senderName, senderRole, text } = data;
      const project = await Project.findById(projectId);
      if (!project) return;
      const isVendor = project.vendor.toString() === senderId;
      const isDeveloper = project.assignedDeveloper?.toString() === senderId;
      if (!isVendor && !isDeveloper) return;

      const message = new Message({ projectId, senderId, senderName, senderRole, text });
      await message.save();

      io.to(projectId).emit('receive_message', {
        _id: message._id,
        projectId,
        senderId,
        senderName,
        senderRole,
        text,
        createdAt: message.createdAt
      });
    } catch (err) {
      console.error('Socket error:', err);
    }
  });

  socket.on('disconnect', () => {});
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));