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
  RtcReceiveFailure,
} from './rtcNetwork.types';
import { updateFnv1aHash } from './rtcNetwork.utils';

export const handleMessage = (
  message: RtcMessage,
  network: RtcNetwork,
  connection?: RtcConnection,
) => {
  const connections = (
    connection
      ? [connection]
      : network.connections.filter((connection) => connection.recipientId === message.to)
  ).filter(Boolean);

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

  network.emit(
    {
      type: RtcNetworkEventType.RECEIVED_DATA,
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
  const c = network.getConnectionByRecipientId(message.from);
  if (c) return;

  if (connections.length) {
    connections.forEach((originConnection) => {
      network
        .createConnectionByRemoteOffer(message.from, message.meta.offer)
        .then((newConnection) => {
          // forward back Answer by origin connection
          if (!newConnection || originConnection.isDead) return;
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
    if (recipientId === network.id || network.getConnectionByRecipientId(recipientId)) return;

    connections.forEach((originConnection) => {
      // if no connection, create a connection and forward local offer
      // forward back by origin connection
      network.createConnectionWithLocalOffer().then((newConnection) => {
        if (!newConnection || originConnection.isDead) return;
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
  const { fileTransferId, fileChunkOffset, fileChunk, fileHash, fileName, fileSize, fileType } =
    message.meta;
  let chunk: Uint8Array<ArrayBuffer> | undefined;
  if (fileChunk instanceof ArrayBuffer) {
    chunk = new Uint8Array(fileChunk);
  } else if (fileChunk instanceof Uint8Array) {
    chunk = Uint8Array.from(fileChunk);
  }
  const key = JSON.stringify([
    message.from,
    connections.map((c) => c.id),
    fileTransferId ?? [fileHash, fileName],
  ]);
  const transfer = network.fileTransfers[key];
  const fail = (reason: RtcReceiveFailure['reason']) => {
    delete network.fileTransfers[key];
    network.emit(
      {
        type: RtcNetworkEventType.RECEIVE_FAILED,
        message: { from: message.from, to: message.to },
        failure: { reason, fileName, fileTransferId },
      },
      connections,
    );
  };

  clearTimeout(transfer?.timeoutId);
  if (
    (fileTransferId !== undefined && typeof fileTransferId !== 'string') ||
    typeof fileName !== 'string' ||
    typeof fileType !== 'string' ||
    typeof fileHash !== 'string' ||
    !Number.isSafeInteger(fileSize) ||
    fileSize < 0 ||
    !chunk ||
    fileChunkOffset !== (transfer?.size ?? 0) ||
    chunk.byteLength > fileSize - fileChunkOffset ||
    (chunk.byteLength === 0 && fileSize !== 0) ||
    (transfer &&
      (transfer.fileSize !== fileSize ||
        transfer.fileName !== fileName ||
        transfer.fileType !== fileType ||
        transfer.fileHash !== fileHash))
  ) {
    fail('invalid-file-chunk');
    return;
  }

  const size = fileChunkOffset + chunk.byteLength;
  const checksum = updateFnv1aHash(chunk, transfer?.checksum);
  const buffers = transfer?.buffers ?? [];
  buffers.push(chunk);

  if (size < fileSize) {
    network.fileTransfers[key] = {
      fileName,
      fileSize,
      fileType,
      fileHash,
      size,
      checksum,
      buffers,
      timeoutId: setTimeout(() => fail('file-timeout'), FILE_TRANSFER_TIMEOUT),
    };
    return;
  }

  if (checksum.toString(16) !== fileHash) {
    fail('file-checksum-mismatch');
    return;
  }

  delete network.fileTransfers[key];
  network.emit(
    {
      type: RtcNetworkEventType.RECEIVED_DATA,
      message: {
        from: message.from,
        to: message.to,
        data: new File(buffers, fileName, { type: fileType }),
      },
    },
    connections,
  );
};
