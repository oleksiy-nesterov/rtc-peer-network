import { createRoute } from '@tanstack/react-router';
import RootRoute from './RootRoute';
import Index from '../pages/Index';

const IndexRoute = createRoute({
  getParentRoute: () => RootRoute,
  path: '/',
  component: Index,
});

export default IndexRoute;
