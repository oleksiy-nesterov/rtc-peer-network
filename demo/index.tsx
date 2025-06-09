import './index.css';
import { RtcNetworkProvider } from '@rtc/rtcNetworkProvider';
import { RouterProvider } from '@tanstack/react-router';
import { createRoot } from 'react-dom/client';
import { SpinnerOverlayProvider } from './providers/SpinnerOverlayProvider';

import { ThemeModeProvider } from './providers/ThemeModeProvider';
import router from './routes';
import { Toaster } from './shadcn/ui/sonner';

const App = () => {
  return (
    <ThemeModeProvider>
      <SpinnerOverlayProvider>
        <RtcNetworkProvider>
          <RouterProvider router={router} />
          <Toaster position="top-center" />
        </RtcNetworkProvider>
      </SpinnerOverlayProvider>
    </ThemeModeProvider>
  );
};

createRoot(document.getElementById('root')!).render(<App />);
