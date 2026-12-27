import { useCallback, useEffect, useState } from 'react';
import { Alert, Button, CircularProgress, Paper, Snackbar, Stack, Typography } from '@mui/material';
import CreatePost from '../components/CreatePost.jsx';
import PostCard from '../components/PostCard.jsx';
import { api } from '../api.js';

export default function Feed({ session, onNeedLogin, onSessionExpired }) {
  const [posts, setPosts] = useState([]);
  const [cursor, setCursor] = useState(null);
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [loadError, setLoadError] = useState('');
  const [notice, setNotice] = useState('');
  const username = session?.user.username;

  const load = useCallback(async (before) => {
    setStatus('loading');
    try {
      const page = await api.getPosts(before);
      setPosts((old) => {
        if (!before) return page.posts;
        const seen = new Set(old.map((p) => p.id));
        return [...old, ...page.posts.filter((p) => !seen.has(p.id))];
      });
      setCursor(page.nextCursor);
      setStatus('ready');
    } catch (err) {
      setLoadError(err.message);
      setStatus('error');
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const patch = (id, change) => setPosts((old) => old.map((p) => (p.id === id ? { ...p, ...change(p) } : p)));

  const handleError = (err) => {
    if (err.status === 401) onSessionExpired();
    setNotice(err.message);
  };

  const createPost = async (body) => {
    try {
      const post = await api.createPost(body, session.token);
      setPosts((old) => [post, ...old]);
    } catch (err) {
      if (err.status === 401) onSessionExpired();
      throw err;
    }
  };

  // The screen changes first, then the server is told. If that fails, it is undone.
  const showLike = (id, liked) =>
    patch(id, (p) => {
      const others = p.likes.filter((name) => name !== username);
      const likes = liked ? [...others, username] : others;
      return { likes, likeCount: likes.length };
    });

  const like = async (post, liked) => {
    if (!session) return onNeedLogin();
    showLike(post.id, liked);
    try {
      await api.setLike(post.id, liked, session.token);
    } catch (err) {
      showLike(post.id, !liked);
      handleError(err);
    }
  };

  const comment = async (post, text) => {
    const temp = { id: `temp-${Date.now()}`, username, text };
    patch(post.id, (p) => ({ comments: [...p.comments, temp], commentCount: p.commentCount + 1 }));
    try {
      const saved = await api.addComment(post.id, text, session.token);
      patch(post.id, () => ({ comments: saved.comments, commentCount: saved.commentCount }));
      return true;
    } catch (err) {
      patch(post.id, (p) => ({ comments: p.comments.filter((c) => c.id !== temp.id), commentCount: p.commentCount - 1 }));
      handleError(err);
      return false;
    }
  };

  return (
    <Stack spacing={2}>
      {session ? (
        <CreatePost username={username} onCreate={createPost} />
      ) : (
        <Paper variant="outlined" sx={{ p: 2 }}>
          <Typography>Log in or sign up to post, like and comment.</Typography>
        </Paper>
      )}

      {posts.map((post) => (
        <PostCard key={post.id} post={post} currentUser={username} onLike={like} onComment={comment} onNeedLogin={onNeedLogin} />
      ))}

      {status === 'loading' && (
        <Stack spacing={1} sx={{ alignItems: 'center', py: 3 }}>
          <CircularProgress size={28} />
          {posts.length === 0 && (
            <Typography variant="body2" color="text.secondary" align="center">Loading posts. The first load can take up to a minute.</Typography>
          )}
        </Stack>
      )}
      {status === 'error' && (
        <Alert severity="error" action={<Button color="inherit" onClick={() => load(posts.length ? cursor : undefined)}>Try again</Button>}>{loadError}</Alert>
      )}
      {status === 'ready' && posts.length === 0 && (
        <Typography align="center" color="text.secondary" sx={{ py: 4 }}>No posts yet. Be the first to share something.</Typography>
      )}
      {status === 'ready' && cursor && <Button variant="outlined" onClick={() => load(cursor)}>Load more</Button>}

      <Snackbar open={Boolean(notice)} autoHideDuration={4000} onClose={() => setNotice('')} message={notice} />
    </Stack>
  );
}
