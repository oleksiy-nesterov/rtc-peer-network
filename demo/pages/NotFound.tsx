import { Center } from '../components/Center';
import { Navigation } from '../components/Navigation';

const NotFound = () => {
  return (
    <Center isFullSize isColumn>
      <h1 className="text-5xl font-extrabold tracking-tight">404</h1>
      <Navigation className="mt-2" label="Demos:" index={false} />
    </Center>
  );
};

export default NotFound;
