const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { initDatabase, prisma } = require('./config/database');
const authRoutes = require('./routes/authRoutes');

const app = express();
const PORT = process.env.PORT || 3003;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'OK', service: 'auth-service' });
});

// Initialize database and start server
initDatabase()
    .then(() => {
        const server = app.listen(PORT, () => {
            console.log(`Auth Service running on port ${PORT}`);
        });

        // Graceful shutdown
        process.on('SIGINT', async () => {
            console.log('Shutting down Auth Service...');
            await prisma.$disconnect();
            server.close(() => {
                console.log('Auth Service closed');
                process.exit(0);
            });
        });

        process.on('SIGTERM', async () => {
            console.log('Shutting down Auth Service...');
            await prisma.$disconnect();
            server.close(() => {
                console.log('Auth Service closed');
                process.exit(0);
            });
        });
    })
    .catch((error) => {
        console.error('Failed to start Auth Service:', error);
        process.exit(1);
    });
