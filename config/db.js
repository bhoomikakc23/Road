
const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);

const mongoose = require('mongoose');

module.exports = async function connectDB() {
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is not set in .env');
  }

  mongoose.set('strictQuery', true);

  await mongoose.connect(process.env.MONGODB_URI, {
    dbName: 'EducationRoadmapDB'
  });

  console.log('MongoDB connected: EducationRoadmapDB');
};
