import { useState } from 'react';
import { Alert, Button, Dialog, DialogContent, DialogTitle, Link, Stack, TextField, Typography } from '@mui/material';
import { api } from '../api.js';

export default function AuthDialog({ mode, onModeChange, onClose, onSuccess }) {
  const isSignup = mode === 'signup';
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const { username, email, password } = form;
      onSuccess(isSignup ? await api.signup({ username, email, password }) : await api.login({ email, password }));
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="xs">
      <DialogTitle sx={{ fontWeight: 700 }}>{isSignup ? 'Create your account' : 'Welcome back'}</DialogTitle>
      <DialogContent>
        <Stack component="form" onSubmit={submit} spacing={2} sx={{ pt: 1 }}>
          {error && <Alert severity="error">{error}</Alert>}
          {isSignup && (
            <TextField label="Username" name="username" value={form.username} onChange={change} autoComplete="username"
              helperText="3 to 20 letters, numbers or underscores" required />
          )}
          <TextField label="Email" name="email" type="email" value={form.email} onChange={change} autoComplete="email" required />
          <TextField label="Password" name="password" type="password" value={form.password} onChange={change}
            autoComplete={isSignup ? 'new-password' : 'current-password'}
            helperText={isSignup ? 'At least 6 characters' : ''} required />
          <Button type="submit" variant="contained" size="large" disableElevation disabled={busy}>
            {busy ? 'Please wait…' : isSignup ? 'Sign up' : 'Log in'}
          </Button>
          <Typography variant="body2" align="center">
            {isSignup ? 'Already have an account? ' : 'New here? '}
            <Link component="button" type="button" onClick={() => { setError(''); onModeChange(isSignup ? 'login' : 'signup'); }}>
              {isSignup ? 'Log in' : 'Sign up'}
            </Link>
          </Typography>
        </Stack>
      </DialogContent>
    </Dialog>
  );
}
