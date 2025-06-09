import { createRoute } from '@tanstack/react-router';
import RootRoute from './RootRoute';
import Demo2 from '../pages/Demo2/Demo2';

const DemoRoute2 = createRoute({
  getParentRoute: () => RootRoute,
  path: '/demo2',
  component: Demo2,
});

export default DemoRoute2;
