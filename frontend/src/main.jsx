import { createRoot } from 'react-dom/client';
import { CssBaseline, ThemeProvider, createTheme } from '@mui/material';
import App from './App.jsx';

const theme = createTheme({
  palette: { primary: { main: '#1565d8' }, background: { default: '#eef2f7' } },
  shape: { borderRadius: 14 },
  typography: { button: { textTransform: 'none', fontWeight: 600 } },
});

createRoot(document.getElementById('root')).render(
  <ThemeProvider theme={theme}>
    <CssBaseline />
    <App />
  </ThemeProvider>
);
