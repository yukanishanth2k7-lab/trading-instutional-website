import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import { ThemeProvider } from './context/ThemeContext.jsx';
import { getRouteByPath, NOT_FOUND_ROUTE } from './data/routes.js';
import { preloadPageTemplate } from './pages/routeComponents.js';
import './index.css';

async function bootstrap() {
  const rootEl = document.getElementById('root');
  if (!rootEl) return;

  const isPrerendered =
    rootEl.hasChildNodes() && !rootEl.innerHTML.trim().startsWith('<!--app-html-->');

  if (isPrerendered) {
    const route = getRouteByPath(window.location.pathname || '/') || NOT_FOUND_ROUTE;
    const preloadedComponent = await preloadPageTemplate(route.template);
    ReactDOM.hydrateRoot(
      rootEl,
      <React.StrictMode>
        <ThemeProvider>
          <App
            wasPrerendered
            initialTemplate={route.template}
            initialPageComponent={preloadedComponent}
          />
        </ThemeProvider>
      </React.StrictMode>
    );
  } else {
    ReactDOM.createRoot(rootEl).render(
      <React.StrictMode>
        <ThemeProvider>
          <App wasPrerendered />
        </ThemeProvider>
      </React.StrictMode>
    );
  }
}

bootstrap();
