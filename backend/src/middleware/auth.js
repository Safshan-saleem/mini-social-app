import jwt from 'jsonwebtoken';

// Reads the "Authorization: Bearer <token>" header and sets req.user.
export function requireAuth(req, res, next) {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ message: 'Please log in first.' });
  }
  try {
    const { id, username } = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id, username };
    next();
  } catch {
    res.status(401).json({ message: 'Your session has expired. Please log in again.' });
  }
}
