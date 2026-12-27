import { useRef, useState } from 'react';
import { Alert, Box, Button, IconButton, InputBase, Paper, Stack } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import ImageIcon from '@mui/icons-material/ImageOutlined';
import UserAvatar from './UserAvatar.jsx';
import { compressImage } from '../utils.js';

export default function CreatePost({ username, onCreate }) {
  const [text, setText] = useState('');
  const [image, setImage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const fileInput = useRef(null);

  const pickImage = async (e) => {
    const file = e.target.files[0];
    e.target.value = ''; // lets the user pick the same file again
    if (!file) return;
    setError('');
    try {
      setImage(await compressImage(file));
    } catch (err) {
      setError(err.message);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await onCreate({ text, image });
      setText('');
      setImage('');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Paper component="form" onSubmit={submit} variant="outlined" sx={{ p: 2 }}>
      <Stack direction="row" spacing={1.5}>
        <UserAvatar username={username} />
        <InputBase multiline fullWidth minRows={2} maxRows={10} placeholder="What's on your mind?" value={text}
          onChange={(e) => setText(e.target.value)} slotProps={{ input: { maxLength: 1000, 'aria-label': 'Post text' } }} />
      </Stack>
      {image && (
        <Box sx={{ position: 'relative', mt: 1.5 }}>
          <Box component="img" src={image} alt="Selected" sx={{ width: '100%', maxHeight: 320, objectFit: 'contain', borderRadius: 2, bgcolor: 'grey.100', display: 'block' }} />
          <IconButton aria-label="Remove image" onClick={() => setImage('')}
            sx={{ position: 'absolute', top: 8, right: 8, color: '#fff', bgcolor: 'rgba(0,0,0,.6)', '&:hover': { bgcolor: 'rgba(0,0,0,.8)' } }}>
            <CloseIcon />
          </IconButton>
        </Box>
      )}
      {error && <Alert severity="error" sx={{ mt: 1.5 }}>{error}</Alert>}
      <Stack direction="row" sx={{ justifyContent: 'space-between', mt: 1.5 }}>
        <input ref={fileInput} type="file" accept="image/*" hidden onChange={pickImage} />
        <Button startIcon={<ImageIcon />} onClick={() => fileInput.current.click()}>Photo</Button>
        <Button type="submit" variant="contained" disableElevation disabled={busy || (!text.trim() && !image)}>
          {busy ? 'Posting…' : 'Post'}
        </Button>
      </Stack>
    </Paper>
  );
}
