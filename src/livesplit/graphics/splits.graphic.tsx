import '@/common/uwcs-bootstrap.css';
import './splits.graphic.css';

import moment from 'moment';
import { CSSProperties, useEffect, useState } from 'react';
import { Button, Form } from 'react-bootstrap';
import { ArrowCounterclockwise, TrashFill, X } from 'react-bootstrap-icons';
import Container from 'react-bootstrap/Container';
import FormControl from 'react-bootstrap/FormControl';
import { createRoot } from 'react-dom/client';
import { RunData, RunDataActiveRun } from 'speedcontrol-util/types/speedcontrol';
import { useReplicant } from 'use-nodecg';

import { getNodeCG } from '@/common/utils';
import { formatTeamName } from '@/common/utils/formats';
import { Split, Splits } from '@/types/schemas';

import { sendToF } from '../messages';

function SplitsView({splits, setSplits}: {splits: Splits, setSplits: (s: Splits) => any}) {
    const [run,] = useReplicant<RunDataActiveRun>("runDataActiveRun", { id: "", teams: [], customData: {} }, { namespace: "nodecg-speedcontrol" });
    if (!run || !splits || !run.teams[0]) return;
    console.log(run.teams);
    const inIframe = window.self !== window.top;

    return <>
        <div className="split-progress" style={{"--prog": splits.splits[splits.current[run.teams[0].id]-1]?.progress || 0} as CSSProperties}></div>
        <ol style={inIframe ? {maxHeight: "20em", overflowX: "auto"} : {}}>{splits.splits.map(s => 
            <li>
                <SplitDisplay split={s} run={run} />
            </li>
        )}</ol>
    </>
}

function SplitDisplay({run, split}: {run : RunData, split: Split}) {
    console.log(split.name, Object.entries(split.times).filter(([_, time]) => time.state == "completed"));
    return <>
        <span style={{font: "mono"}}>{split.time}</span> {split.name} <i>({Math.round(split.progress * 100)}%)</i>
        {Object.keys(split.times).length != 0 && <ul>
            {Object.entries(split.times).filter(([_, time]) => time.state == "completed")
                .map(([teamId, time]) => {
                    console.log("TIME", split.name, teamId, time);
                    const team = run.teams.find((team) => team.id == teamId);
                    return <li>{team ? formatTeamName(team) : "Unknown Team"}: {time.time}</li>
                })}
        </ul>}
    </>
}

export function SplitsComp() {
    const [splits, setSplits] = useReplicant<Splits>("splits", null, { namespace: "livesplit" });
    return <div className="m-3">
        {splits && <SplitsView splits={splits!} setSplits={setSplits} />}
    </div>
}

const root = createRoot(document.getElementById('root')!);
root.render(<SplitsComp />);