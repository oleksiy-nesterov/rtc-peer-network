import { Link } from '@tanstack/react-router';
import { ChevronLeft } from 'lucide-react';
import router from '../routes';
import { cn } from '@/shadcn/lib/utils';
import { Button } from '@/shadcn/ui/button';
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
} from '@/shadcn/ui/navigation-menu';

export const BackToDemos = ({ className }: { className?: string }) => (
  <Button asChild variant="ghost" size="icon" className={cn('size-11 shrink-0', className)}>
    <Link to="/" aria-label="Back to demos">
      <ChevronLeft className="size-6" />
    </Link>
  </Button>
);

type NavigationProps = {
  label?: string;
  index?: boolean;
  className?: string;
};

export const Navigation = ({ label = 'Pages', index = true, className }: NavigationProps) => (
  <div className={cn('flex items-center gap-1.5', className)}>
    {label}
    <NavigationMenu>
      <NavigationMenuList>
        {Object.keys(router.routesByPath)
          .filter((path) => index || path !== '/')
          .map((path) => (
            <NavigationMenuItem key={path}>
              <NavigationMenuLink asChild>
                <Link to={path}>{path}</Link>
              </NavigationMenuLink>
            </NavigationMenuItem>
          ))}
      </NavigationMenuList>
    </NavigationMenu>
  </div>
);
