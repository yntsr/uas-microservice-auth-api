const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const prisma = new PrismaClient();

const initDatabase = async () => {
  try {
    // Test connection
    await prisma.$connect();
    console.log('Auth database connected successfully');
    
    // Create default admin user if not exists
    const existingAdmin = await prisma.user.findUnique({
      where: { username: 'admin' }
    });
    
    if (!existingAdmin) {
      const hashedPassword = await bcrypt.hash('admin123', 10);
      await prisma.user.create({
        data: {
          username: 'admin',
          password: hashedPassword,
          name: 'Administrator',
          role: 'admin'
        }
      });
      console.log('Default admin user created: admin / admin123');
    }
    
    console.log('Auth database initialized successfully');
  } catch (error) {
    console.error('Database initialization error:', error);
    throw error;
  }
};

module.exports = { prisma, initDatabase };
