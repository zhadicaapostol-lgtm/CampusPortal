const mongoose = require('mongoose');

async function connectToDatabase() {
    const uri = process.env.MONGODB_URI;
    if (!uri) {
        throw new Error('MONGODB_URI environment variable is required.');
    }

    await mongoose.connect(uri);
    console.log(`Connected to MongoDB database: ${mongoose.connection.db?.databaseName || 'connected'}`);
}

module.exports = connectToDatabase;
