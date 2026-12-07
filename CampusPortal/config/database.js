const mongoose = require('mongoose');

async function connectToDatabase() {
    const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/studentDB';
    await mongoose.connect(uri);
    console.log(`Connected to MongoDB database: ${mongoose.connection.name}`);
}

module.exports = connectToDatabase;
