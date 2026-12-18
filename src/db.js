
const { MongoClient } = require('mongodb');

async function connectDB(databaseName = 'learning') {
    const uri = process.env.MONGODB_URI;

    if (!uri) {
        throw new Error('MONGODB_URI environment variable is not set');
    }

    const client = new MongoClient(uri);

    try {
        await client.connect();
        console.log('MongoDB connected successfully!');
        return {
            db: client.db(databaseName),
            client
        };
    } catch (error) {
        await client.close().catch(() => { });
        throw error;
    }
}

module.exports = { connectDB };
