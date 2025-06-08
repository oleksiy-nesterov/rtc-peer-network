import './index.css';
import { RtcNetworkProvider } from '@rtc/rtcNetworkProvider';
import { createRoot } from 'react-dom/client';
import { Demo } from './components/Demo/Demo';
import { SpinnerOverlayProvider } from './providers/SpinnerOverlayProvider';

import { ThemeModeProvider } from './providers/ThemeModeProvider';
import { Toaster } from './shadcn/ui/sonner';

const App = () => {
  return (
    <ThemeModeProvider>
      <SpinnerOverlayProvider>
        <RtcNetworkProvider>
          <Demo />
          <Toaster position="top-center" />
        </RtcNetworkProvider>
      </SpinnerOverlayProvider>
    </ThemeModeProvider>
  );
};

createRoot(document.getElementById('root')!).render(<App />);
