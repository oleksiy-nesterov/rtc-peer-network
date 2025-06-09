import { createRootRoute, Outlet } from '@tanstack/react-router';
import NotFound from '../pages/NotFound';

const RootRoute = createRootRoute({
  component: () => <Outlet />,
  notFoundComponent: NotFound,
});

export default RootRoute;
