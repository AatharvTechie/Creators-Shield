import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import accountManagerRouter from './routes/accountManager.js';
import aiManagerRouter from './routes/aiManager.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5001;

app.use(cors());
app.use(express.json());
app.use('/api/account-manager', accountManagerRouter);
app.use('/api/ai-manager', aiManagerRouter);

// MongoDB connection
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
}).then(() => {
  console.log('✅ Connected to MongoDB');
}).catch((err) => {
  console.error('❌ MongoDB connection error:', err);
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Account Manager API running' });
});

app.listen(PORT, () => {
  console.log(`🚀 Account Manager server running on port ${PORT}`);
});