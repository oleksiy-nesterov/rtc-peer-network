import RtcConnection from './rtcConnection';
import { RtcNetworkEventType } from './rtcEventListener';
import { RtcNetwork } from './rtcNetwork';
import { FILE_TRANSFER_TIMEOUT } from './rtcNetwork.constants';
import {
  RtcMessage,
  isOfferRtcMessage,
  isAnswerRtcMessage,
  isRecipientsRtcMessage,
  isFileRtcMessage,
  RtcOfferMessage,
  RtcAnswerMessage,
  RtcRecipientsMessage,
  RtcFileMessage,
} from './rtcNetwork.types';

export const handleMessage = (
  message: RtcMessage,
  network: RtcNetwork,
  connection?: RtcConnection,
) => {
  let connections: RtcConnection[];
  if (connection) {
    connections = [connection];
  } else {
    connections = network.connections.filter((connection) => connection.recipientId === message.to);
  }

  network.emit(
    {
      type: RtcNetworkEventType.CONNECTION_MESSAGE,
      message: message,
    },
    connections,
  );

  if (message.to && message.to !== network.id) {
    // forward message to recipient
    network.sendMessageToRecipients(message, [message.to]);
    return;
  }
  if (isOfferRtcMessage(message)) {
    handleOfferMessage(message, network, connections);
    return;
  }
  if (isAnswerRtcMessage(message)) {
    handleAnswerMessage(message, network);
    return;
  }
  if (isRecipientsRtcMessage(message)) {
    handleRecipientsMessage(message, network, connections);
    return;
  }
  if (isFileRtcMessage(message)) {
    handleFileMessage(message, network, connections);
    return;
  }

  // custom message
  network.emit(
    {
      type: RtcNetworkEventType.CONNECTION_MESSAGE_WITH_DATA,
      message: message,
    },
    connections,
  );
};

const handleOfferMessage = (
  message: RtcOfferMessage,
  network: RtcNetwork,
  connections: RtcConnection[],
) => {
  if (network.getConnectionByRecipientId(message.from)) {
    return;
  }
  if (connections.length) {
    connections.forEach((originConnection) => {
      network
        .createConnectionByRemoteOffer(message.from, message.meta.offer)
        .then((newConnection) => {
          // forward back Answer by origin connection
          if (!newConnection || originConnection.isDead) {
            return;
          }
          network.sendMessage(
            {
              ...network.getSignalMessage(newConnection),
              to: message.from,
            },
            originConnection,
          );
        });
    });
  } else {
    network.createConnectionByRemoteOffer(message.from, message.meta.offer);
  }
};

const handleAnswerMessage = (message: RtcAnswerMessage, network: RtcNetwork) => {
  network.applyRemoteAnswer(message.from, message.meta.offerHash, message.meta.answer);
};

const handleRecipientsMessage = (
  message: RtcRecipientsMessage,
  network: RtcNetwork,
  connections: RtcConnection[],
) => {
  message.meta.recipients.forEach((recipientId) => {
    if (recipientId === network.id || network.getConnectionByRecipientId(recipientId)) {
      return;
    }
    connections.forEach((originConnection) => {
      // if no connection, create a connection and forward local offer
      // forward back by origin connection
      network.createConnectionWithLocalOffer().then((newConnection) => {
        if (!newConnection || originConnection.isDead) {
          return;
        }
        network.sendMessage(
          {
            ...network.getSignalMessage(newConnection),
            to: recipientId,
          },
          originConnection,
        );
      });
    });
  });
};

const handleFileMessage = (
  message: RtcFileMessage,
  network: RtcNetwork,
  connections: RtcConnection[],
) => {
  const { fileChunkOffset, fileChunk, fileHash, fileName, fileSize, fileType } = message.meta;
  const key = `${message.from}-${fileHash}-${fileName}-${connections.map((c) => c.id).join('-')}`;

  if (fileChunkOffset === 0 && !network.fileTransfers[key]) {
    network.fileTransfers[key] = {
      size: 0,
      buffers: [],
      timeoutId: setTimeout(() => {
        delete network.fileTransfers[key];
        // emit timeout event ...
      }, FILE_TRANSFER_TIMEOUT),
    };
  }

  const transfer = network.fileTransfers[key];

  if (!transfer) {
    return;
  }

  transfer.buffers.push(fileChunk);
  transfer.size += fileChunk.byteLength;

  if (transfer.size >= fileSize) {
    const fileMessage = {
      from: message.from,
      to: message.to,
      data: new File([new Blob(transfer.buffers)], fileName, {
        type: fileType,
        lastModified: Date.now(),
      }),
    };
    clearTimeout(transfer.timeoutId);
    delete network.fileTransfers[key];
    network.emit(
      {
        type: RtcNetworkEventType.CONNECTION_MESSAGE_WITH_DATA,
        message: fileMessage,
      },
      connections,
    );
  }
};
