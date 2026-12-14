import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// From `react-router/dom`: it brings `flushSync`, so a navigation renders inside its transition.
import { RouterProvider } from 'react-router/dom';
import { AppDataProvider } from './app/AppData';
import { createAppRouter } from './app/routes';
import { UpdateHintHost } from './app/UpdateHintHost';
import './index.css';

const container = document.getElementById('root');
if (!container) {
  throw new Error('Root element #root not found');
}

createRoot(container).render(
  <StrictMode>
    <AppDataProvider>
      <RouterProvider router={createAppRouter()} />
    </AppDataProvider>
    <UpdateHintHost />
  </StrictMode>,
);
