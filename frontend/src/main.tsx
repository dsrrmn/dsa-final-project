import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// Standard type system: Inter 500/600/700 for headings, Roboto 400/500/700 for text.
// Fontsource self-hosts the Google Fonts files with font-display: swap.
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import '@fontsource/roboto/400.css';
import '@fontsource/roboto/400-italic.css';
import '@fontsource/roboto/500.css';
import '@fontsource/roboto/700.css';
import '@fontsource/roboto/700-italic.css';
// SINAG wordmark only.
import '@fontsource/instrument-serif/400.css';
import './index.css';
import { App } from './App';

const root = document.getElementById('root');
if (!root) throw new Error('Root element #root not found');

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
