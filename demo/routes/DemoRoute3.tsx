import { createRoute } from '@tanstack/react-router';
import Demo3 from '../pages/Demo3/Demo3';
import RootRoute from './RootRoute';

const DemoRoute3 = createRoute({
  getParentRoute: () => RootRoute,
  path: '/demo3',
  component: Demo3,
});

export default DemoRoute3;
