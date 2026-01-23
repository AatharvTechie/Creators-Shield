import mongoose from 'mongoose';

// Get MongoDB URI from environment variable, with fallback
const MONGODB_URI = process.env.MONGODB_URI || "";

console.log('🔌 MongoDB URI configured:', MONGODB_URI ? 'Yes' : 'No');

if (!MONGODB_URI) {
  throw new Error('Please define the MONGODB_URI environment variable inside .env or .env.local')
}

interface Cached {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

let globalWithMongoose = global as typeof globalThis & {
  mongoose: Cached;
};

let cached = globalWithMongoose.mongoose;

if (!cached) {
  cached = globalWithMongoose.mongoose = { conn: null, promise: null };
}

async function connectToDatabase() {
  try {
    if (cached.conn) {
      console.log('✅ Using cached database connection');
      return { db: cached.conn.connection.db };
    }

    if (!cached.promise) {
      console.log('🔌 Creating new database connection...');
      console.log('🔌 Using URI:', MONGODB_URI.substring(0, 50) + '...');

      const connectWithRetry = async (retries = 3): Promise<typeof mongoose> => {
        for (let i = 0; i < retries; i++) {
          try {
            console.log(`Attempting MongoDB connection (attempt ${i + 1}/${retries})`);

            const connection = await mongoose.connect(MONGODB_URI, {
              serverSelectionTimeoutMS: 30000,
              socketTimeoutMS: 45000,
              connectTimeoutMS: 30000,
              maxPoolSize: 5,
              minPoolSize: 1,
              maxIdleTimeMS: 30000,
              retryWrites: true,
              retryReads: true,
              w: 'majority',
              wtimeoutMS: 10000,
            });

            console.log('✅ MongoDB connected successfully');
            return connection;
          } catch (error) {
            console.error(`MongoDB connection attempt ${i + 1} failed:`, error);
            if (i === retries - 1) {
              console.error('All MongoDB connection attempts failed');
              throw error;
            }
            // Wait 3 seconds before retrying
            await new Promise(resolve => setTimeout(resolve, 3000));
          }
        }
        throw new Error('Failed to connect to MongoDB');
      };

      cached.promise = connectWithRetry();
    }

    cached.conn = await cached.promise;
    if (!cached.conn || !cached.conn.connection || !cached.conn.connection.db) {
      throw new Error('MongoDB connection failed: Connection or DB is missing');
    }
    return { db: cached.conn.connection.db };
  } catch (error) {
    console.error('Error in connectToDatabase:', error);
    cached.promise = null;
    throw error;
  }
}

export default connectToDatabase;
