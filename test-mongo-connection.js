const mongoose = require('mongoose');
require('dotenv').config();

console.log('Testing MongoDB connection...');
console.log('Using URI:', process.env.MONGODB_URI);

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/attendance_system_v2')
  .then(() => {
    console.log('✅ MongoDB connected successfully');
    
    // Test if we can access the collections
    const collections = mongoose.connection.collections;
    console.log('Available collections:');
    Object.keys(collections).forEach(collection => {
      console.log(`  - ${collection}`);
    });
    
    mongoose.connection.close();
  })
  .catch(err => {
    console.log('❌ MongoDB connection failed:', err.message);
    
    console.log('\nTroubleshooting steps:');
    console.log('1. Ensure MongoDB is running on your system');
    console.log('2. Check if the MongoDB URI is correct');
    console.log('3. Verify that the database "attendance_system_v2" exists');
    console.log('4. Check MongoDB logs for any errors');
  });