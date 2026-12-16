import React from 'react';
import { Network } from './components/Network';
import { Header } from '../../components/Header';
import { Navigation } from '../../components/Navigation';
import { ThemeModeSwitcher } from '../../components/ThemeModeSwitcher';
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@/shadcn/ui/resizable';

const Demo2 = () => {
  return (
    <div className="flex flex-col h-dvh w-dvw">
      <Header
        before={<Navigation label="Demos" mode="menu" index={false} />}
        title="RTC Network Demo 2"
      >
        <ThemeModeSwitcher />
      </Header>
      <div className="flex-1 p-2">
        <ResizablePanelGroup orientation="horizontal" className="w-full h-full rounded-lg border">
          <ResizablePanel defaultSize="33%" maxSize="70%" minSize="10%">
            <Network />
          </ResizablePanel>
          <ResizableHandle withHandle />
          <ResizablePanel defaultSize="33%" maxSize="70%" minSize="10%">
            <Network />
          </ResizablePanel>
          <ResizableHandle withHandle />
          <ResizablePanel defaultSize="33%" maxSize="70%" minSize="10%">
            <Network />
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>
    </div>
  );
};

export default Demo2;
