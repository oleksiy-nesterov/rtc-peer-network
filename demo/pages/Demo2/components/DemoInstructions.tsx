import { DemoLinks } from '../../../components/DemoLinks';
import { Instructions } from '../../../components/Instructions';

export const DemoInstructions = ({ connected = false }: { connected?: boolean }) => (
  <Instructions>
    {connected && <DemoLinks name="Demo 2" />}
    <ol className="list-decimal space-y-1.5 ps-5">
      <li>Open Demo 2 on both devices. For a local test, use the same Wi-Fi network.</li>
      <li>
        On the first device, choose <strong>Connect → Show QR</strong>.
      </li>
      <li>
        On the second device, choose <strong>Connect → Scan QR</strong> and scan the invitation. The
        device displays a <strong>QR answer</strong> automatically.
      </li>
      <li>
        On the first device, choose <strong>Scan QR Answer</strong> and scan the reply.
      </li>
    </ol>
    <p>
      Once connected, anyone in the chat can use <strong>Connect</strong> to invite another device.
    </p>
  </Instructions>
);
