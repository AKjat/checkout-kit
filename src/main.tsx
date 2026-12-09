import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { CheckoutProvider } from './state/CheckoutContext';
import './styles/global.scss';

const root = document.getElementById('root');
if (!root) throw new Error('Missing #root element');

createRoot(root).render(
  <StrictMode>
    <CheckoutProvider>
      <App />
    </CheckoutProvider>
  </StrictMode>,
);
