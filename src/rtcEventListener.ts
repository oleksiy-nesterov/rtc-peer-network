import RtcConnection from './rtcConnection';
import { RtcMessage, RtcReceiveFailure } from './rtcNetwork.types';

export enum RtcConnectionEventType {
  CONNECTION_CHANGED = 'connection-changed',
  CONNECTION_OPENED = 'connection-opened',
  CONNECTION_DESTROYED = 'connection-destroyed',
  CONNECTION_CHANNEL_OPENED = 'connection-channel-opened',
  CONNECTION_CHANNEL_CLOSED = 'connection-channel-closed',
  CONNECTION_MESSAGE_RECEIVED = 'connection-message-received',
  CONNECTION_MESSAGE_SENT = 'connection-message-sent',
}

export enum RtcNetworkEventType {
  RECEIVED_DATA = 'received-data',
  RECEIVE_FAILED = 'receive-failed',
  SENT_DATA = 'sent-data',
  LOCAL_OFFER_INIT_CONNECTION = 'local-offer-init-connection',
  REMOTE_OFFER_INIT_CONNECTION = 'remote-offer-init-connection',
  REMOTE_ANSWER_APPLIED = 'remote-answer-applied',
  DESTROY = 'destroy',
}

export type RtcEventType = RtcNetworkEventType | RtcConnectionEventType;

export type RtcNetworkConnectionEventDetail = {
  type: RtcEventType;
  eventDate: Date;
  connectionId?: string;
  recipientId?: string;
  message?: Omit<RtcMessage, 'to'> & { to?: string };
  failure?: RtcReceiveFailure;
};

export type RtcNetworkConnectionEvent = CustomEvent<RtcNetworkConnectionEventDetail>;

class RtcEventListener {
  private eventTarget = new EventTarget();

  private listeners = new Set<{
    type: RtcEventType;
    listener: (event: RtcNetworkConnectionEvent) => void;
    options?: AddEventListenerOptions;
  }>();

  addEventListener(
    type: RtcEventType,
    listener: (event: RtcNetworkConnectionEvent) => void,
    options?: AddEventListenerOptions,
  ) {
    this.eventTarget.addEventListener(type, listener as EventListener, options);
    this.listeners.add({ type, listener, options });
  }

  on = this.addEventListener.bind(this);

  removeEventListener(type: RtcEventType, listener: (event: RtcNetworkConnectionEvent) => void) {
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
    eventData: Omit<RtcNetworkConnectionEventDetail, 'connectionId' | 'eventDate' | 'type'> & {
      type: RtcEventType | RtcEventType[];
    },
    connection?: RtcConnection | RtcConnection[],
  ) {
    const date = new Date();
    (Array.isArray(connection) ? connection : [connection]).filter(Boolean).forEach((c) => {
      if (c) c.updatedAt = date;
      const { type, ...rest } = eventData;
      (Array.isArray(type) ? type : [type]).forEach((eventType) => {
        this.eventTarget.dispatchEvent(
          new CustomEvent<RtcNetworkConnectionEventDetail>(eventType, {
            detail: {
              ...rest,
              type: eventType,
              connectionId: c?.id,
              recipientId: c?.recipientId,
              eventDate: date,
            },
          }),
        );
      });
    });
  }
}

export default RtcEventListener;
