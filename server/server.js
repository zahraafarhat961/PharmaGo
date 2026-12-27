import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

import { initializeDatabase } from './src/initDb.js';
import { query } from './src/config/db.js';
import publicRoutes from './src/routes/public/publicRoutes.js';
import customerRoutes from './src/routes/customer/customerRoutes.js';
import adminRoutes from './src/routes/admin/adminRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const _dirname = path.dirname(_filename);

dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/uploads', express.static(
    path.join(__dirname, 'uploads')
));

app.get('/api/health', async (req, res) => {
    try {
        await query('SELECT 1');
        res.json({
            status: 'online',
            system: 'PharmaGo'
        });
    } catch {
        res.status(503).json({
            status: 'database unavailable'
        });
    }
});

app.use('/api/public', publicRoutes);
app.use('/api/customer', customerRoutes);
app.use('/api/admin', adminRoutes);

app.use('/api', (req, res) => {
    res.status(404).json({
        success: false,
        message: 'API route not found'
    });
});

const clientDist = path.join(__dirname, '../client/dist');

app.use(express.static(clientDist));

app.get('*', (req, res) => {
    res.sendFile(path.join(clientDist, 'index.html'));
});

app.use((err, req, res, next) => {
    console.error(err);
    res.status(err.status || 500).json({
        success: false,
        message: 'Server error'
    });
});

async function startServer() {
    try {
        if (
            process.env.NODE_ENV === 'production' &&
            (!process.env.JWT_SECRET ||
            process.env.JWT_SECRET.length < 32)
        ) {
            throw new Error('Set a secure JWT_SECRET');
        }

        await initializeDatabase();

        app.listen(PORT, '0.0.0.0', () => {
            console.log('PharmaGo running on port ${PORT}');
        });
    } catch (error) {
        console.error(error.message);
        process.exit(1);
    }
}

startServer();
