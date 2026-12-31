import React from 'react';
import ReactDOM from 'react-dom/client';
import 'katex/dist/katex.min.css';
import { App } from './App';
import { ContentPromptStudio } from './components/ContentPromptStudio';
import './styles/app.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
    <ContentPromptStudio />
  </React.StrictMode>
);
