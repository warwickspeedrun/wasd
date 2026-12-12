import { createMessageListenersBundle } from '@/common/messages';

type ListenerTypes = {
    "start": undefined,
    "reset": undefined,
    "pause": undefined,
    "unpause": undefined,
    "add": number,
    "set": number
}

export const { sendTo, sendToF, listenTo } = createMessageListenersBundle<ListenerTypes>("countdown");