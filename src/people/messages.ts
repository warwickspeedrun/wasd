import { createMessageListenersBundle } from '@/common/messages';
import { Person } from '@/types/schemas';

export type ListenerTypes = {
    setPerson: {
        id: string,
        person: Person
    },
    loadRunners: {
        code: string,
        slug: string
    },

    move: {
        person: string,
        sourceCat: string,
        sourceIndex: number,
        targetCat: string,
        targetIndex: number
    },
    add: {
        person: string,
        category: string,
        index: number
    },
    remove: {
        person: string,
        category: string
    },

    new: {
        category?: string,
        index?: number
    },
    delete: {
        person: string
    }
}

export const { sendTo, sendToF, listenTo } = createMessageListenersBundle<ListenerTypes>();