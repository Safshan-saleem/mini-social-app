import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth.js';
import postRoutes from './routes/posts.js';

const app = express();

app.set('trust proxy', 1); // Render runs the app behind a proxy
// CLIENT_URL can hold several addresses separated by commas. Empty = allow all.
const origins = (process.env.CLIENT_URL || '').split(',').map((s) => s.trim().replace(/\/$/, '')).filter(Boolean);
app.use(cors({ origin: origins.length ? origins : '*' }));
app.use(express.json({ limit: '3mb' }));

app.get('/', (req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', authRoutes);
app.use('/api/posts', postRoutes);

app.use((req, res) => res.status(404).json({ message: 'Not found.' }));

// Express 5 sends errors from async routes here.
app.use((err, req, res, next) => {
  if (err.type === 'entity.too.large') return res.status(413).json({ message: 'Image is too large.' });
  if (err.status && err.status < 500) return res.status(err.status).json({ message: 'Bad request.' });
  console.error(err);
  res.status(500).json({ message: 'Something went wrong. Please try again.' });
});

export default app;
