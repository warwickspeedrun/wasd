import './countdown.scss';

import { useReplicant } from '@/common/react-hooks';
import { msToApproxTimeString } from '@/countdown/utils';

export function CountdownComp() {
    const [countdown,] = useReplicant("countdown", "countdown");
    const [cdText] = useReplicant("countdownText", "countdown");
    if (!countdown) return null;

    return <div className="countdown fw-semibold">
        <div className="msg text-center">{cdText}</div>
        <div className="time tabnum text-center lh-1">{msToApproxTimeString(countdown.state == "running" ? countdown.value : 0)}</div>
    </div>
}