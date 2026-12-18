import { createRouter } from '@tanstack/react-router';
import DemoRoute1 from './DemoRoute1';
import DemoRoute2 from './DemoRoute2';
import DemoRoute3 from './DemoRoute3';
import IndexRoute from './IndexRoute';
import RootRoute from './RootRoute';

const routeTree = RootRoute.addChildren([IndexRoute, DemoRoute1, DemoRoute2, DemoRoute3]);

const router = createRouter({ routeTree, basepath: import.meta.env.BASE_URL });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

export default router;
