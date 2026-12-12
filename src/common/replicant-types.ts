import NodeCG from 'nodecg/types';
import { useCallback, useEffect, useMemo, useReducer, useState } from 'react';
import {
    RunData, RunDataActiveRun, RunDataActiveRunSurrounding, RunDataArray, RunFinishTimes, Timer,
    TimerChangesDisabled, TwitchCommercialTimer
} from 'speedcontrol-util/types/speedcontrol/schemas';

import { Replicants } from '@/types/schemas';

declare const nodecg: NodeCG.ClientAPI;

export type UseReplicantOptions<T> = {
	defaultValue?: T;
	bundle?: string;
	persistent?: boolean;
};

type NodeCGSpeedcontrolReplicants = {
    "runDataArray": RunDataArray,
    "runDataActiveRun": RunDataActiveRun,
    "runDataActiveRunSurrounding": RunDataActiveRunSurrounding,
    "timer": Timer,
    "runFinishTimes": RunFinishTimes,
    "timerChangesDisabled": TimerChangesDisabled,
    "twitchCommercialTimer": TwitchCommercialTimer
}

export type AllReps = Replicants & {
    "nodecg-speedcontrol": NodeCGSpeedcontrolReplicants
}

export type Bundle = keyof AllReps;
export type Replicant<B extends Bundle> = keyof B;
export type ReplicantType<B extends Bundle, R extends keyof AllReps[B]> = AllReps[B][R];
