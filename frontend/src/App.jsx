import { useState } from 'react';
import { AppBar, Box, Button, Container, Toolbar, Typography } from '@mui/material';
import AuthDialog from './components/AuthDialog.jsx';
import Feed from './pages/Feed.jsx';

const STORAGE_KEY = 'mini-social-session';

function loadSession() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
}

export default function App() {
  const [session, setSession] = useState(loadSession);
  const [authMode, setAuthMode] = useState(null); // null | 'login' | 'signup'

  const saveSession = (next) => {
    setSession(next);
    try {
      if (next) localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      else localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Storage can be blocked. The user then stays logged in until the page closes.
    }
  };

  return (
    <>
      <AppBar position="sticky" color="inherit" elevation={0} sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Container maxWidth="sm" disableGutters>
          <Toolbar sx={{ gap: 1 }}>
            <Typography variant="h6" component="h1" color="primary" sx={{ flexGrow: 1, fontWeight: 800 }}>
              Mini Social
            </Typography>
            {session ? (
              <>
                <Typography variant="body2" noWrap sx={{ maxWidth: 130 }}>@{session.user.username}</Typography>
                <Button onClick={() => saveSession(null)}>Log out</Button>
              </>
            ) : (
              <>
                <Button onClick={() => setAuthMode('login')}>Log in</Button>
                <Button variant="contained" disableElevation onClick={() => setAuthMode('signup')}>Sign up</Button>
              </>
            )}
          </Toolbar>
        </Container>
      </AppBar>

      <Container component="main" maxWidth="sm" sx={{ py: 2, px: { xs: 1.5, sm: 3 } }}>
        <Feed
          session={session}
          onNeedLogin={() => setAuthMode('login')}
          onSessionExpired={() => { saveSession(null); setAuthMode('login'); }}
        />
        <Box sx={{ height: 24 }} />
      </Container>

      {authMode && (
        <AuthDialog
          mode={authMode}
          onModeChange={setAuthMode}
          onClose={() => setAuthMode(null)}
          onSuccess={(next) => { saveSession(next); setAuthMode(null); }}
        />
      )}
    </>
  );
}
