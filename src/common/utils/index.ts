import SpeedcontrolUtil from 'speedcontrol-util';
import { NodeCGServer } from 'speedcontrol-util/types/nodecg/lib/nodecg-instance';

import type NodeCG from 'nodecg/types';

import type { Configschema } from '@/types/schemas';
export type NoNulls<T> = { [P in keyof T]: NonNullable<T[P]>; };
export type AllNulls<T> = { [P in keyof T]: null; };

export type NoUndef<T> = { [P in keyof T]: Exclude<T[P], undefined>; };
export type AllUndef<T> = { [P in keyof T]: undefined; };


// NodeCG Message send error or success ack
export function sendError(ack: NodeCG.Acknowledgement | undefined, msg: string) {
    if (ack && !ack.handled) ack(new Error(msg));
}

export function sendSuccess<T>(ack: NodeCG.Acknowledgement | undefined, value: T) {
    if (ack && !ack.handled) ack(null, value);
}


// Store NodeCG Singleton
export let ncg: NodeCG.ServerAPI<Configschema>;    // For server
declare const nodecg: NodeCG.ClientAPI<Configschema>;   // For browser

export function storeNodeCG(nodecgObj: NodeCG.ServerAPI<Configschema>) {
    ncg = nodecgObj;
}

export function getNodeCG(): NodeCG.ServerAPI<Configschema> {
    return ncg || nodecg;
}


// Store SpeedControl Singleton
let speedcontrolUtil: SpeedcontrolUtil;

export function getSpeedControlUtil(): SpeedcontrolUtil {
    if (!speedcontrolUtil) {
        const anyNCG = (ncg as any);
        if (!("extensions" in anyNCG)) anyNCG.extensions = anyNCG.extension;
        speedcontrolUtil = new SpeedcontrolUtil(anyNCG as NodeCGServer);
    }
    return speedcontrolUtil;
}


