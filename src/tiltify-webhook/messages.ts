import { createMessageListenersBundle } from '@/common/messages';
import { Login as WHLogin } from '@/types/schemas/tiltify-webhook';

export type WebhookListenerTypes = {
    "connect": Partial<WHLogin>,
    "disconnect": undefined,
    "connected": undefined
}

export const listeners = createMessageListenersBundle<WebhookListenerTypes>("tiltify-webhook");
export default listeners;
export const { listenTo, sendTo, sendToF } = listeners;