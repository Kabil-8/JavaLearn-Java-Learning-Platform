// index.js
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const http = require('http');
require('dotenv').config();

const app = express();

/* =====================================================
   ✅ CORS (Production Safe)
===================================================== */
app.use(cors({
  origin: true, // allows all origins (safe for API backend)
  credentials: true,
}));

/* =====================================================
   ✅ Body Parsers
===================================================== */
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

/* =====================================================
   ✅ Health Check (Required for Render)
===================================================== */
app.get('/healthz', (req, res) => {
  res.status(200).send('OK');
});

/* =====================================================
   ✅ Root Route (Optional but useful)
===================================================== */
app.get('/', (req, res) => {
  res.json({ message: "JavaLearn Backend Running 🚀" });
});

/* =====================================================
   ✅ MongoDB Connection
===================================================== */
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => {
    console.error('❌ MongoDB connection error:', err);
    process.exit(1);
  });

/* =====================================================
   ✅ Create HTTP Server (Required for WebSocket)
===================================================== */
const server = http.createServer(app);

/* =====================================================
   ✅ WebSocket Setup
===================================================== */
const { setupWebSocketCompiler } = require('./src/server/websocketCompiler');
setupWebSocketCompiler(server);

/* =====================================================
   ✅ API Routes
===================================================== */
app.use('/api/auth', require('./src/routes/auth'));
app.use('/api/compile', require('./src/routes/compile'));
app.use('/api/topics', require('./src/routes/topics'));
app.use('/api/tutorials', require('./src/routes/tutorials'));
app.use('/api/quizzes', require('./src/routes/quizzes'));
app.use('/api/reports', require('./src/routes/reports'));
app.use('/api/progress', require('./src/routes/progress'));
app.use('/api/admin', require('./src/routes/admin'));

/* =====================================================
   ✅ Test Route
===================================================== */
app.get('/api/test', (req, res) => {
  res.json({ message: 'API is working!' });
});

/* =====================================================
   ✅ 404 Handler
===================================================== */
app.use((req, res) => {
  res.status(404).json({
    msg: 'Route not found',
    requestedUrl: req.originalUrl,
    method: req.method
  });
});

/* =====================================================
   ✅ Global Error Handler
===================================================== */
app.use((err, req, res, next) => {
  console.error('❌ Global Error:', err.stack);
  res.status(500).json({
    msg: process.env.NODE_ENV === 'production'
      ? 'Internal Server Error'
      : err.message
  });
});

/* =====================================================
   ✅ Start Server (Render Compatible)
===================================================== */
const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
