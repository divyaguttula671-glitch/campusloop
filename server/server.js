require('dotenv').config();
const app = require('./app');
const { connectDB } = require('./config/db');
const User = require('./models/User');
const seedDatabase = require('./utils/seedData');

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    // Check if auto-seed is helpful (e.g. empty database or in-memory DB)
    const userCount = await User.countDocuments();
    if (userCount === 0) {
      console.log('[CampusLoop] Database is empty. Seeding initial demo data...');
      await seedDatabase(false);
    }

    const server = app.listen(PORT, () => {
      console.log(`====================================================`);
      console.log(`🚀 CampusLoop Backend Server Running on Port ${PORT}`);
      console.log(`📡 API Base URL: http://localhost:${PORT}/api`);
      console.log(`🔒 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`====================================================`);
    });

    const shutdown = async () => {
      console.log('\n[CampusLoop] Gracefully shutting down server...');
      server.close(() => {
        console.log('[CampusLoop] HTTP server closed.');
        process.exit(0);
      });
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  } catch (error) {
    console.error('[CampusLoop] Critical server startup failure:', error);
    process.exit(1);
  }
};

startServer();
