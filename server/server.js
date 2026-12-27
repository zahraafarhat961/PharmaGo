import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

import { initializeDatabase } from './src/initDb.js';
import publicRoutes from './src/routes/public/publicRoutes.js';
import customerRoutes from './src/routes/customer/customerRoutes.js';
import adminRoutes from './src/routes/admin/adminRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables
dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static uploads for prescription images & receipts
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    system: 'PharmaGo Pharmacy Management System',
    timestamp: new Date().toISOString()
  });
});

// Mount modular role routes
app.use('/api/public', publicRoutes);
app.use('/api/customer', customerRoutes);
app.use('/api/admin', adminRoutes);

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Unhandled Error:', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});

// Initialize database and start server
async function startServer() {
  try {
    await initializeDatabase();
    app.listen(PORT, () => {
      console.log(`===============================================`);
      console.log(` PharmaGo Backend API is running on port ${PORT}`);
      console.log(` Database: ${process.env.DB_NAME || 'pharmago_db'}`);
      console.log(`===============================================`);
    });
  } catch (error) {
    console.error('Fatal: Failed to initialize database and server:', error.message);
    // Start server even if DB connection fails temporarily so user gets informative API response
    app.listen(PORT, () => {
      console.log(`PharmaGo API running with DB initialization warning on port ${PORT}`);
    });
  }
}

startServer();
