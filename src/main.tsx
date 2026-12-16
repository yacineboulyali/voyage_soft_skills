import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import LocalGame from './LocalGame';
import App from './App.tsx';
import './index.css';
import { registerSW } from 'virtual:pwa-register';

import { SettingsProvider } from './contexts/SettingsContext.tsx';
import { AudioProvider } from './contexts/AudioContext.tsx';

// Register service worker for PWA
registerSW({ immediate: true });

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <SettingsProvider>
      <AudioProvider>
        {import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY ? <App /> : <LocalGame />}
      </AudioProvider>
    </SettingsProvider>
  </StrictMode>,
);
