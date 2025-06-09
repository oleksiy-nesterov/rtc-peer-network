import { Center } from '../components/Center';
import { Navigation } from '../components/Navigation';
import { SkullIcon } from 'lucide-react';

const NotFound = () => {
  return (
    <Center isFullSize isColumn>
      <SkullIcon strokeWidth={0.75} size={200} className="pb-8" />
      <h1 className="text-5xl font-extrabold tracking-tight">404</h1>
      <Navigation className="mt-2" label="Demos:" index={false} />
    </Center>
  );
};

export default NotFound;
