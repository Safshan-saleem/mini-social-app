import mongoose from 'mongoose';

// Likes and comments live inside the post, so the app needs only two collections.
const commentSchema = new mongoose.Schema(
  {
    username: { type: String, required: true },
    text: { type: String, required: true, trim: true, maxlength: 500 },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

const postSchema = new mongoose.Schema(
  {
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    username: { type: String, required: true },
    text: { type: String, trim: true, maxlength: 1000, default: '' },
    image: { type: String, default: '' }, // compressed image as a data URL
    likes: { type: [String], default: [] }, // usernames
    comments: { type: [commentSchema], default: [] },
  },
  { timestamps: true }
);

export default mongoose.model('Post', postSchema);
