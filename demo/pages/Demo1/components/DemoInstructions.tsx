import { DemoLinks } from '../../../components/DemoLinks';
import { Instructions } from '../../../components/Instructions';

export const DemoInstructions = () => (
  <Instructions>
    <DemoLinks name="Demo 1" />
    <ol className="list-decimal space-y-1.5 ps-5">
      <li>Open Demo 1 on both devices. For a local test, use the same Wi-Fi network.</li>
      <li>
        On the first device, choose <strong>Create Connection → New Connection</strong> to show the
        QR code.
      </li>
      <li>
        On the second device, choose <strong>Create Connection → Use Connection Signal</strong>. Tap{' '}
        <strong>Scan QR</strong>, point your camera at the code, then press <strong>Apply</strong>.
      </li>
      <li>On the second device, tap the QR button on the connection card to show the reply.</li>
      <li>
        On the first device, choose <strong>Confirm Connection</strong>, scan or paste the reply,
        and press <strong>Apply</strong>.
      </li>
      <li>
        When both cards show <strong>connected</strong>, send a message each way. Use the image
        button to test sending an image.
      </li>
    </ol>
  </Instructions>
);
