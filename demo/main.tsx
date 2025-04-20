import '@radix-ui/themes/styles.css';
import './index.css';
import React from 'react';
import ReactDOM from 'react-dom/client';

import { Demo } from './components/Demo';
import { ThemeToggleProvider } from './providers/ThemeToggleProvider';

const App = () => {
  return (
    <ThemeToggleProvider
      accentColor="brown"
      radius="small"
      scaling="90%"
      panelBackground="translucent"
    >
      <Demo />
    </ThemeToggleProvider>
  );
};

ReactDOM.createRoot(document.getElementById('root')!).render(<App />);
