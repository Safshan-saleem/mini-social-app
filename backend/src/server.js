import mongoose from 'mongoose';
import app from './app.js';

const { MONGODB_URI, JWT_SECRET, PORT = 5000 } = process.env;

if (!MONGODB_URI || !JWT_SECRET) {
  console.error('Please set MONGODB_URI and JWT_SECRET.');
  process.exit(1);
}

try {
  await mongoose.connect(MONGODB_URI, { dbName: 'minisocial' });
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
} catch (err) {
  console.error('Could not connect to MongoDB:', err.message);
  process.exit(1);
}
