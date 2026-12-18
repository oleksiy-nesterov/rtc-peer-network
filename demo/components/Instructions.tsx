import { ChevronDown } from 'lucide-react';
import { ReactNode } from 'react';
import { DemoLinks } from './DemoLinks';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/shadcn/ui/collapsible';

export const Instructions = ({ name, children }: { name: string; children: ReactNode }) => {
  return (
    <Collapsible className="text-sm leading-relaxed text-muted-foreground">
      <CollapsibleTrigger className="group flex w-full cursor-pointer items-center gap-2 rounded-lg px-4 py-3 text-left font-semibold hover:text-foreground">
        <ChevronDown
          aria-hidden="true"
          className="size-4 shrink-0 motion-safe:transition-transform group-data-[state=open]:rotate-180"
        />
        How to connect devices
      </CollapsibleTrigger>
      <CollapsibleContent className="space-y-3 px-4 pb-4">
        <DemoLinks name={name} />
        {children}
      </CollapsibleContent>
    </Collapsible>
  );
};
