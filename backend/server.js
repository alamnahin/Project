const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*", // For development. Be more specific in production.
    methods: ["GET", "POST"]
  }
});

// Import routes
const authRoutes = require('./routes/auth');
const adminRoutes = require('./routes/admin');

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);

app.get('/', (req, res) => {
  res.send('Shishu Vahan Backend Server');
});

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log('New client connected:', socket.id);

  // Admin clients join a special 'admins' room
  socket.on('join-admin-room', () => {
    socket.join('admins');
    console.log(`Socket ${socket.id} joined admin room`);
  });

  // Join a route room
  socket.on('join-route', (routeId) => {
    socket.join(`route_${routeId}`);
    console.log(`Socket ${socket.id} joined route ${routeId}`);
  });

  // Handle driver location updates
  socket.on('driver:location_update', (data) => {
    const { routeId, lat, lng } = data;
    // Broadcast to all clients in the route room
    socket.to(`route_${routeId}`).emit('server:location_updated', { lat, lng });
    // Also broadcast to admins
    socket.to('admins').emit('server:location_updated', { routeId, lat, lng });
  });

  // Handle parent SOS alerts
  socket.on('parent:sos_alert', (data) => {
    const { routeId, parentId, location } = data;
    // Broadcast to all clients in the route room and admins
    io.to(`route_${routeId}`).emit('server:sos_alert', { parentId, location });
    io.to('admins').emit('server:sos_alert', { routeId, parentId, location });
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong!' });
});

// --- THIS IS THE FIXED SECTION ---

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI;

// We will only start the server AFTER the database is connected
const startServer = async () => {
  try {
    // 1. Connect to MongoDB
    // We removed the deprecated options (useNewUrlParser, etc.)
    await mongoose.connect(MONGO_URI);
    
    // 2. If successful, log it!
    console.log('✅ MongoDB Connected...');

    // 3. ONLY THEN, start the server
    server.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
    });

  } catch (err) {
    // 4. If it fails, log the error and exit
    console.error('❌ MongoDB connection error:', err.message);
    process.exit(1); // Exit the application with an error
  }
};

// Run the function to start the server
startServer();