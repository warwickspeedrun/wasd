import './countdown.scss';

import { useReplicant } from 'use-nodecg';

import { Countdown, CountdownText } from '@/types/schemas';

import { msToApproxTimeString, msToTimeString } from '../../../../countdown/utils';

export function CountdownComp() {
    const [countdown,] = useReplicant<Countdown>("countdown", { "value": 0, "state": "paused" });
    const [cdText] = useReplicant<CountdownText>("countdownText", "Back Soon");
    if (!countdown) return null;

    return <div className="countdown fw-semibold">
        <div className="msg text-center">{cdText}</div>
        <div className="time tabnum text-center lh-1">{msToApproxTimeString(countdown.state == "running" ? countdown.value : 0)}</div>
    </div>
}