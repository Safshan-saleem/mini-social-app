import { Router } from 'express';
import mongoose from 'mongoose';
import Post from '../models/Post.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
const IMAGE = /^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/;
const MAX_IMAGE_LENGTH = 2_000_000;

const toJSON = (post) => ({
  id: post._id,
  username: post.username,
  text: post.text,
  image: post.image,
  createdAt: post.createdAt,
  likes: post.likes,
  likeCount: post.likes.length,
  comments: post.comments.map((c) => ({ id: c._id, username: c.username, text: c.text, createdAt: c.createdAt })),
  commentCount: post.comments.length,
});

router.param('id', (req, res, next, id) => {
  if (!mongoose.isValidObjectId(id)) return res.status(404).json({ message: 'Post not found.' });
  next();
});

// Public feed, newest first. Uses a cursor (last post id) so pages stay
// correct and fast even when new posts arrive while someone is scrolling.
router.get('/', async (req, res) => {
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 30);
  const { before } = req.query;
  const filter = typeof before === 'string' && mongoose.isValidObjectId(before) ? { _id: { $lt: before } } : {};

  const posts = await Post.find(filter).sort({ _id: -1 }).limit(limit + 1);
  const hasMore = posts.length > limit;
  const page = posts.slice(0, limit);
  res.json({ posts: page.map(toJSON), nextCursor: hasMore ? page.at(-1)._id : null });
});

router.post('/', requireAuth, async (req, res) => {
  const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
  const image = typeof req.body?.image === 'string' ? req.body.image : '';

  if (!text && !image) return res.status(400).json({ message: 'Write something or add an image.' });
  if (text.length > 1000) return res.status(400).json({ message: 'Post is too long (1000 characters max).' });
  if (image && (image.length > MAX_IMAGE_LENGTH || !IMAGE.test(image))) {
    return res.status(400).json({ message: 'Please use a JPG, PNG, WebP or GIF image under 1.5 MB.' });
  }

  const post = await Post.create({ author: req.user.id, username: req.user.username, text, image });
  res.status(201).json(toJSON(post));
});

// Like and unlike are separate, so sending the same request twice is safe.
const setLike = (operator) => async (req, res) => {
  const post = await Post.findByIdAndUpdate(
    req.params.id,
    { [operator]: { likes: req.user.username } },
    { returnDocument: 'after' }
  );
  if (!post) return res.status(404).json({ message: 'Post not found.' });
  res.json(toJSON(post));
};
router.put('/:id/like', requireAuth, setLike('$addToSet'));
router.delete('/:id/like', requireAuth, setLike('$pull'));

router.post('/:id/comments', requireAuth, async (req, res) => {
  const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
  if (!text || text.length > 500) {
    return res.status(400).json({ message: 'Comment must be 1 to 500 characters.' });
  }
  const post = await Post.findByIdAndUpdate(
    req.params.id,
    { $push: { comments: { username: req.user.username, text } } },
    { returnDocument: 'after', runValidators: true }
  );
  if (!post) return res.status(404).json({ message: 'Post not found.' });
  res.status(201).json(toJSON(post));
});

export default router;
