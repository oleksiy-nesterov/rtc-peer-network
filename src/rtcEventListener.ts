import RtcConnection from './rtcConnection';
import { RtcMessage } from './rtcNetwork.types';

export enum RtcNetworkEventType {
  CONNECTION_CHANGED = 'connection-changed',
  CONNECTION_CLOSED = 'connection-closed',
  CONNECTION_CREATED = 'connection-created',
  CONNECTION_CREATED_WITH_LOCAL_OFFER = 'connection-created-with-local-offer',
  CONNECTION_CREATED_BY_REMOTE_OFFER = 'connection-created-by-remote-offer',
  CONNECTION_APPLIED_REMOTE_ANSWER = 'connection-applied-remote-answer',
  CONNECTION_MESSAGE = 'connection-message',
  CONNECTION_MESSAGE_WITH_PAYLOAD = 'connection-message-with-payload',
  CONNECTION_MESSAGE_WITH_FILE = 'connection-message-with-file',
  CHANNEL_OPENED = 'channel-opened',
  CHANNEL_CLOSED = 'channel-closed',
}

export type RtcNetworkConnectionEventDetail = {
  type: RtcNetworkEventType;
  connectionId: string;
  eventDate: string;
  recipientId?: string;
  message?: RtcMessage;
};

export type RtcNetworkConnectionEvent = CustomEvent<RtcNetworkConnectionEventDetail>;

class RtcEventListener {
  private eventTarget = new EventTarget();

  private listeners = new Set<{
    type: RtcNetworkEventType;
    listener: (event: RtcNetworkConnectionEvent) => void;
    options?: AddEventListenerOptions;
  }>();

  addEventListener(
    type: RtcNetworkEventType,
    listener: (event: RtcNetworkConnectionEvent) => void,
    options?: AddEventListenerOptions,
  ) {
    this.eventTarget.addEventListener(type, listener as EventListener, options);
    this.listeners.add({ type, listener, options });
  }

  on = this.addEventListener.bind(this);

  removeEventListener(
    type: RtcNetworkEventType,
    listener: (event: RtcNetworkConnectionEvent) => void,
  ) {
    this.eventTarget.removeEventListener(type, listener as EventListener);
    this.listeners.forEach((entry) => {
      if (entry.type === type && entry.listener === listener) {
        this.listeners.delete(entry);
      }
    });
  }

  off = this.removeEventListener.bind(this);

  removeAllEventListeners() {
    for (const { type, listener } of this.listeners) {
      this.eventTarget.removeEventListener(type, listener as EventListener);
    }
    this.listeners.clear();
  }

  offAll = this.removeAllEventListeners.bind(this);

  emit(
    connection: RtcConnection,
    eventData: Omit<RtcNetworkConnectionEventDetail, 'connectionId' | 'eventDate'>,
  ) {
    connection.updatedAt = new Date().toISOString();
    return this.eventTarget.dispatchEvent(
      new CustomEvent<RtcNetworkConnectionEventDetail>(eventData.type, {
        detail: {
          ...eventData,
          type: eventData.type,
          connectionId: connection.id,
          recipientId: connection.recipientId,
          eventDate: connection.updatedAt,
        },
      }),
    );
  }
}

export default RtcEventListener;
