
import dotenv from 'dotenv';
import path from 'path';

// Load main .env file from the root directory
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const config = {
  jwtSecret: process.env.JWT_SECRET,
  openaiApiKey: process.env.OPENAI_API_KEY,
  mongodbUri: process.env.MONGODB_URI,
};

if (!config.jwtSecret) {
  throw new Error('JWT_SECRET is not defined in the environment variables');
}

export default config;
