import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import {redirectPortfolioOnLoad} from './portfolioRedirect';
import './index.css';

if (!redirectPortfolioOnLoad()) {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
