import { useState } from 'react';
import { Box, Button, Collapse, Divider, IconButton, InputBase, Paper, Stack, Typography } from '@mui/material';
import CommentIcon from '@mui/icons-material/ChatBubbleOutlineOutlined';
import HeartIcon from '@mui/icons-material/Favorite';
import HeartOutlineIcon from '@mui/icons-material/FavoriteBorder';
import SendIcon from '@mui/icons-material/Send';
import UserAvatar from './UserAvatar.jsx';
import { timeAgo } from '../utils.js';

// "Liked by asha, ravi and 3 others"
function likedBy(likes) {
  const shown = likes.slice(0, 2).join(', ');
  const rest = likes.length - 2;
  return `Liked by ${shown}${rest > 0 ? ` and ${rest} other${rest > 1 ? 's' : ''}` : ''}`;
}

export default function PostCard({ post, currentUser, onLike, onComment, onNeedLogin }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const liked = Boolean(currentUser) && post.likes.includes(currentUser);

  const submit = async (e) => {
    e.preventDefault();
    const value = text.trim();
    if (!value) return;
    setText('');
    const ok = await onComment(post, value);
    if (!ok) setText(value); // give the text back if saving failed
  };

  return (
    <Paper component="article" variant="outlined" sx={{ overflow: 'hidden' }}>
      <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', p: 2, pb: 1 }}>
        <UserAvatar username={post.username} />
        <Box sx={{ minWidth: 0 }}>
          <Typography noWrap sx={{ fontWeight: 700, lineHeight: 1.3 }}>{post.username}</Typography>
          <Typography variant="caption" color="text.secondary">{timeAgo(post.createdAt)}</Typography>
        </Box>
      </Stack>

      {post.text && <Typography sx={{ px: 2, pb: 1.5, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{post.text}</Typography>}
      {post.image && (
        <Box component="img" src={post.image} alt={`Posted by ${post.username}`} loading="lazy"
          sx={{ width: '100%', maxHeight: 520, objectFit: 'contain', bgcolor: 'grey.100', display: 'block' }} />
      )}
      {post.likeCount > 0 && (
        <Typography variant="body2" color="text.secondary" sx={{ px: 2, pt: 1, overflowWrap: 'anywhere' }}>{likedBy(post.likes)}</Typography>
      )}

      <Stack direction="row" sx={{ px: 1, py: 0.5 }}>
        <Button color={liked ? 'error' : 'inherit'} startIcon={liked ? <HeartIcon /> : <HeartOutlineIcon />}
          aria-pressed={liked} aria-label={`Like, ${post.likeCount}`} onClick={() => onLike(post, !liked)}>
          {post.likeCount}
        </Button>
        <Button color="inherit" startIcon={<CommentIcon />} aria-expanded={open} aria-label={`Comments, ${post.commentCount}`}
          onClick={() => setOpen(!open)}>
          {post.commentCount}
        </Button>
      </Stack>

      <Collapse in={open} unmountOnExit>
        <Divider />
        <Stack spacing={1.5} sx={{ p: 2 }}>
          {post.comments.length === 0 && <Typography variant="body2" color="text.secondary">No comments yet.</Typography>}
          {post.comments.map((c) => (
            <Stack key={c.id} direction="row" spacing={1}>
              <UserAvatar username={c.username} size={30} />
              <Box sx={{ bgcolor: 'background.default', borderRadius: 2, px: 1.5, py: 1, minWidth: 0 }}>
                <Typography variant="body2" sx={{ fontWeight: 700 }}>{c.username}</Typography>
                <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{c.text}</Typography>
              </Box>
            </Stack>
          ))}
          {currentUser ? (
            <Stack component="form" direction="row" onSubmit={submit} sx={{ border: 1, borderColor: 'divider', borderRadius: 6, pl: 2, pr: 0.5 }}>
              <InputBase fullWidth placeholder="Write a comment" value={text} onChange={(e) => setText(e.target.value)}
                slotProps={{ input: { maxLength: 500, 'aria-label': 'Comment text' } }} />
              <IconButton type="submit" color="primary" aria-label="Send comment" disabled={!text.trim()}><SendIcon /></IconButton>
            </Stack>
          ) : (
            <Button onClick={onNeedLogin}>Log in to comment</Button>
          )}
        </Stack>
      </Collapse>
    </Paper>
  );
}
