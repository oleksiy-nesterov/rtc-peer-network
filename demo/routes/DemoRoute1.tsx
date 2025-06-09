import { createRoute } from '@tanstack/react-router';
import RootRoute from './RootRoute';
import Demo1 from '../pages/Demo1/Demo1';

const DemoRoute1 = createRoute({
  getParentRoute: () => RootRoute,
  path: '/demo1',
  component: Demo1,
});

export default DemoRoute1;
