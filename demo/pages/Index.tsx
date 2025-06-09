import { RadioTowerIcon } from 'lucide-react';
import { Center } from '../components/Center';
import { Navigation } from '../components/Navigation';

const Index = () => {
  return (
    <Center isFullSize isColumn>
      <RadioTowerIcon strokeWidth={0.75} size={200} className="pb-8" />
      <h2 className="text-3xl font-semibold tracking-tight first:mt-0">
        Welcome <b>RTC Network</b> Demos
      </h2>
      <Navigation className="mt-2" label="Demos:" index={false} />
    </Center>
  );
};

export default Index;
