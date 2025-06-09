import { MoonIcon, SunIcon } from 'lucide-react';
import { ReactNode } from 'react';
import { Navigation } from './Navigation';
import { useThemeMode } from '../providers/ThemeModeProvider';
import { Button } from '@/shadcn/ui/button';
import { Separator } from '@/shadcn/ui/separator';

type HeaderProps = {
  title: string;
  subtitle?: string;
  children?: ReactNode | ReactNode[];
};

export const Header = (props: HeaderProps) => {
  const { mode, setMode } = useThemeMode();

  const toggle = () => {
    setMode(mode === 'light' ? 'dark' : 'light');
  };

  const { title, subtitle, children } = props;

  return (
    <>
      <div className="flex justify-between items-center p-2">
        <div className="flex items-center gap-1.5">
          <Navigation label="Demos" mode="menu" index={false} />
          <div>
            <h3 className="font-semibold leading-none">{title}</h3>
            {subtitle}
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {children}
          <Button variant="ghost" className="rounded-full" onClick={toggle}>
            {mode === 'dark' ? <MoonIcon /> : <SunIcon />}
          </Button>
        </div>
      </div>
      <Separator />
    </>
  );
};
