import '@radix-ui/themes/styles.css';
import './index.css';
import { createRoot } from 'react-dom/client';

import { Demo } from './components/Demo/Demo';
import { SpinnerOverlayProvider } from './providers/SpinnerProvider';
import { ThemeToggleProvider } from './providers/ThemeToggleProvider';
import { RtcNetworkProvider } from '@/rtcNetworkProvider';

const App = () => {
  return (
    <ThemeToggleProvider
      accentColor="brown"
      radius="small"
      scaling="90%"
      // panelBackground="translucent"
    >
      <SpinnerOverlayProvider>
        <RtcNetworkProvider>
          <Demo />
        </RtcNetworkProvider>
      </SpinnerOverlayProvider>
    </ThemeToggleProvider>
  );
};

createRoot(document.getElementById('root')!).render(<App />);
