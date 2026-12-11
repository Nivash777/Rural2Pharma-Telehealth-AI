import http from 'http';
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { Server } from 'socket.io';
import connectDB from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import patientRoutes from './routes/patientRoutes.js';
import doctorRoutes from './routes/doctorRoutes.js';
import appointmentRoutes from './routes/appointmentRoutes.js';
import symptomRoutes from './routes/symptomRoutes.js';
import imageRoutes from './routes/imageRoutes.js';
import prescriptionRoutes from './routes/prescriptionRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

dotenv.config();

const app = express();
const server = http.createServer(app);

const clientOrigin = process.env.CLIENT_URL || 'http://localhost:5173';

app.use(
  cors({
    origin: clientOrigin,
    credentials: true,
  })
);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'Rural2Pharma & TeleHealth AI API' });
});

app.use('/api/auth', authRoutes);
app.use('/api/patients', patientRoutes);
app.use('/api/doctors', doctorRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/symptoms', symptomRoutes);
app.use('/api/images', imageRoutes);
app.use('/api/prescriptions', prescriptionRoutes);
app.use('/api/ai', aiRoutes);

app.use(notFound);
app.use(errorHandler);

// Socket.IO WebRTC signaling for video consultations
const io = new Server(server, {
  cors: {
    origin: clientOrigin,
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

io.on('connection', (socket) => {
  socket.on('join-room', ({ roomId, userId, role, name }) => {
    if (!roomId) return;
    socket.join(roomId);
    socket.to(roomId).emit('user-joined', { socketId: socket.id, userId, role, name });

    socket.on('offer', ({ offer, to }) => {
      if (to) {
        io.to(to).emit('offer', { offer, from: socket.id });
      } else {
        socket.to(roomId).emit('offer', { offer, from: socket.id });
      }
    });

    socket.on('answer', ({ answer, to }) => {
      if (to) {
        io.to(to).emit('answer', { answer, from: socket.id });
      } else {
        socket.to(roomId).emit('answer', { answer, from: socket.id });
      }
    });

    socket.on('ice-candidate', ({ candidate, to }) => {
      if (to) {
        io.to(to).emit('ice-candidate', { candidate, from: socket.id });
      } else {
        socket.to(roomId).emit('ice-candidate', { candidate, from: socket.id });
      }
    });

    socket.on('leave-room', () => {
      socket.leave(roomId);
      socket.to(roomId).emit('user-left', { socketId: socket.id });
    });

    socket.on('disconnect', () => {
      socket.to(roomId).emit('user-left', { socketId: socket.id });
    });
  });
});

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  server.listen(PORT, () => {
    console.log(`Rural2Pharma backend running on port ${PORT}`);
  });
});
