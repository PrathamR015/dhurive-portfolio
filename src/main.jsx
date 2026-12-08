import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import './styles/base.css';
import './styles/cover.css';
import './styles/board.css';
import './styles/items.css';
import './styles/editorial.css';
import './styles/spread.css';
import './styles/pages.css';
import './styles/intro.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);
