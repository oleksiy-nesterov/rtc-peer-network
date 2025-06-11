import { EarIcon, QrCodeIcon, UserRoundIcon, XIcon } from 'lucide-react';
import { CircleItem } from './components/CircleItem';
import { Header } from '../../components/Header';
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@/shadcn/ui/resizable';

const Demo2 = () => {
  return (
    <div className="flex flex-col h-dvh w-dvw">
      <Header title="RTC Network Demo 2" />
      <div className="flex-1 p-2">
        <ResizablePanelGroup direction="horizontal" className="w-full h-full rounded-lg border">
          <ResizablePanel defaultSize={33} maxSize={70} minSize={10} className="p-2 flex gap-2">
            <CircleItem
              label="UserName"
              buttons={[
                {
                  onClick: () => console.log('Button 1 clicked'),
                  tooltip: 'Close Connection',
                  icon: <XIcon />,
                }
              ]}
            >
              <UserRoundIcon size={32} />
            </CircleItem>

            <CircleItem
              label="..."
              isLoading={true}
              buttons={[
                {
                  onClick: () => console.log('Button 1 clicked'),
                  tooltip: 'Close Connection',
                  icon: <XIcon />,
                },
                {
                  onClick: () => console.log('Button 2 clicked'),
                  tooltip: 'Show Signal',
                  icon: <QrCodeIcon />,
                },
              ]}
            >
              <EarIcon size={32} />
            </CircleItem>
          </ResizablePanel>
          <ResizableHandle withHandle />
          <ResizablePanel defaultSize={33} maxSize={70} minSize={10}></ResizablePanel>
          <ResizableHandle withHandle />
          <ResizablePanel defaultSize={33} maxSize={70} minSize={10}></ResizablePanel>
        </ResizablePanelGroup>
      </div>
    </div>
  );
};

export default Demo2;
