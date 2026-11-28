import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './i18n/index.ts';
import './index.css';
import App from './App.tsx';
import {readerRootOptions} from './utils/readerRootOptions';

createRoot(document.getElementById('root')!,readerRootOptions).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
