import '@radix-ui/themes/styles.css';
import './index.css';
import { createRoot } from 'react-dom/client';

import { Demo } from './components/Demo/Demo';
import { ThemeToggleProvider } from './providers/ThemeToggleProvider';
import { RTCPeerNetworkProvider } from '../src/rtcPeerNetworkProvider';
import { SpinnerOverlayProvider } from './providers/SpinnerProvider';

const App = () => {
  return (
    <ThemeToggleProvider
      accentColor="brown"
      radius="small"
      scaling="90%"
      // panelBackground="translucent"
    >
      <SpinnerOverlayProvider>
        <RTCPeerNetworkProvider>
          <Demo />
        </RTCPeerNetworkProvider>
      </SpinnerOverlayProvider>
    </ThemeToggleProvider>
  );
};

createRoot(document.getElementById('root')!).render(<App />);
