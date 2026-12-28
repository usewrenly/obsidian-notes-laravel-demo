import React from 'react';
import { createRoot } from 'react-dom/client';
import { createInertiaApp } from '@inertiajs/react';
import Login from './Pages/Auth/Login';
import Register from './Pages/Auth/Register';
import NotesIndex from './Pages/Notes/Index';

const pages: Record<string, React.ComponentType<any>> = {
  'Auth/Login': Login,
  'Auth/Register': Register,
  'Notes/Index': NotesIndex,
};

createInertiaApp({
  title: (title) => (title ? `${title} — Obsidian Notes` : 'Obsidian Notes'),
  resolve: (name) => {
    const page = pages[name];
    if (!page) {
      throw new Error(`Inertia page not found: ${name}`);
    }
    return page;
  },
  setup({ el, App, props }) {
    createRoot(el).render(<App {...props} />);
  },
});
