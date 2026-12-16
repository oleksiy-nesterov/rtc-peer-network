import { Link } from '@tanstack/react-router';
import { ElementType, HTMLAttributes, useMemo } from 'react';
import router from '../routes';
import { cn } from '@/shadcn/lib/utils';
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from '@/shadcn/ui/navigation-menu';

const getLinks = (Wrapper?: ElementType, isIndex = true) => {
  return Object.keys(router.routesByPath)
    .filter((path) => isIndex || (!isIndex && path !== '/'))
    .map((path) => {
      if (Wrapper) {
        return (
          <Wrapper key={path}>
            <NavigationMenuLink asChild>
              <Link to={path}>{path}</Link>
            </NavigationMenuLink>
          </Wrapper>
        );
      }
      return (
        <NavigationMenuLink key={path} asChild>
          <Link to={path}>{path}</Link>
        </NavigationMenuLink>
      );
    });
};

type NavigationProps = {
  label?: string;
  mode?: 'menu' | 'list';
  index?: boolean;
  className?: HTMLAttributes<HTMLDivElement>['className'];
};

export const Navigation = ({
  label = 'Pages',
  mode = 'list',
  index = true,
  className,
}: NavigationProps) => {
  const items = useMemo(() => {
    if (mode === 'menu') {
      return (
        <NavigationMenu className={className}>
          <NavigationMenuList>
            <NavigationMenuItem>
              <NavigationMenuTrigger>{label}</NavigationMenuTrigger>
              <NavigationMenuContent className="min-w-[10em]">
                {getLinks(undefined, index)}
              </NavigationMenuContent>
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>
      );
    }
    return (
      <NavigationMenu>
        <NavigationMenuList> {getLinks(NavigationMenuItem, index)}</NavigationMenuList>
      </NavigationMenu>
    );
  }, [className, index, label, mode]);

  return mode === 'menu' ? (
    items
  ) : (
    <div className={cn('flex items-center gap-1.5', className)}>
      {label} {items}
    </div>
  );
};
