import '@/common/uwcs-bootstrap.css';

import { klona } from 'klona';
import NodeCG from 'nodecg/types';
import { createRef, useEffect, useMemo, useState } from 'react';
import { ArrowCounterclockwise, Pause, Play, PlusLg, Trash } from 'react-bootstrap-icons';
import Accordion from 'react-bootstrap/Accordion';
import Button from 'react-bootstrap/Button';
import { createRoot } from 'react-dom/client';

import { DnDMonitor } from '@/common/components/dndlist';
import { useReplicant } from '@/common/react-hooks';
import { SafeMarkdown } from '@/common/utils/barmarkdown';
import { Configschema } from '@/types/schemas';
import { Bank, Current, MsgRef, Pools, Queue } from '@/types/schemas/ticker';
import { UniqueIdentifier } from '@dnd-kit/abstract';
import {
    BeforeDragStartEvent, DragDropProvider, DragEndEvent, useDragDropMonitor
} from '@dnd-kit/react';
import { isSortable } from '@dnd-kit/react/sortable';

import { sendTo, sendToF } from '../../messages';
import { PoolComp } from './components/msgpool';

declare const nodecg: NodeCG.ClientAPI<Configschema>;

const timeFormat = new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "numeric", second: "numeric" });

interface HoverStates {
	dragging: boolean;
	hoverQueue: boolean;
	showBin: boolean;
}

export interface PreludeInfo {
	lastCA: MsgRef | null;
	prelude: MsgRef[];
	length: number;
}


function sendDragAndDropMove(sourceId: string | undefined, sourceIndex: number, destinationId: string | undefined, destinationIndex: number, queue: Queue, pools: Pools, preludeLength: number) {
	console.log(sourceId, sourceIndex, destinationId, destinationIndex);
	if (sourceId === undefined || sourceIndex === undefined || destinationId === undefined || destinationIndex === undefined) return;
	if (sourceId !== "queue" && destinationId !== "queue") {
		// Moving pools (pool to pool)

		let destID = destinationId;
		if (destinationId.startsWith("title-")) destID = destinationId.slice(6);
		if (sourceId === destID) return;

		const da = pools![destID].msgs;
		// Adjust for removal of old changing index of drop location
		const ind = sourceId === destID && sourceIndex < destinationIndex ? destinationIndex + 1 : destinationIndex;
		sendTo("movePool", {
			aref: klona(pools![sourceId].msgs[sourceIndex]),
			oldpid: sourceId,
			newpid: destID,
			before: klona(destinationIndex === da.length ? null : da[ind])
		})
	} else if (sourceId === "queue" && destinationId === "queue") {
		sendTo("reorderQueue", { // Reordering queue elements (queue to queue)
			aref: queue!.msgs[sourceIndex - preludeLength],
			before: queue!.msgs[destinationIndex - preludeLength]
		});
	} else if (sourceId !== "queue" && destinationId === "queue") {
		sendTo("enqueue", { // Adding to queue (pool to queue)
			mid: pools![sourceId].msgs[sourceIndex].id,
			before: queue!.msgs[destinationIndex - preludeLength]
		})
	} else { // (sourceId === "queue" && destinationId !== "queue")
		// Removing from queue (queue to pool)
		sendTo("dequeue", { aref: queue!.msgs[sourceIndex - preludeLength] })
	}
}

function CurrentMsg({ current }: { current: Current }) {
	return <>
		<h3>Current</h3>
		<div className="card message m-1">
			<div className="card-body hstack gap-2">
				<span className="flex-grow-1 line-clamp-1">
					<SafeMarkdown>{current.text || ""}</SafeMarkdown>
				</span>
				<span className="flex-shrink-0">
					{current.pause ? "paused" : `until ${timeFormat.format(current.endTime)}`}
				</span>
			</div>
		</div>
	</>
}

function PoolsComp({ pools, order, bank, showBin }: { pools: Pools, order: string[], bank: Bank, showBin: boolean }) {
	return <div className="vstack w-50">
		<h2>Messages Pools</h2>
		<Button className="d-inline mb-2" onClick={sendToF("addPool", {})}><PlusLg /> Add Pool</Button>
		<Accordion className="pools overflow-auto" alwaysOpen>
			{order.map((pid) => {
				const pool = pools[pid];
				if (pool === undefined) return <Accordion.Item eventKey="0"><h3 key={pid}>Error: Corresponding Pool does not exist for pool id {pid}</h3></Accordion.Item>
				const contents = pool.msgs.map(mid => bank![mid.id]);
				return <PoolComp id={pid} key={pid} pool={pool} contents={contents} />
			})}
			{showBin && <div className="trash"><Trash className="queue-trash" /></div>}
		</Accordion>
	</div>
}

function BarIframe() {
	const iframeRef = createRef<HTMLIFrameElement>();
	const parRef = createRef<HTMLDivElement>();
	const [scale, setScale] = useState(1.0);
	useEffect(() => {
		const interval = setInterval(() => {
			if (!parRef.current) return;
			const newScale = parRef.current.offsetWidth / 1920.0;
			if (newScale != scale) setScale(newScale);
		}, 100);
		return () => clearInterval(interval);
	})

	return <div ref={parRef} style={{ transform: `scale(${scale})`, transformOrigin: "top left" }} className='w-100 overflow-none'>
		<iframe ref={iframeRef} src={nodecg.bundleConfig.barURL ?? "/bundles/wasd/graphics/wasd/graphics/bar/bar.graphic.html"} height="70" width="1920" className="sticky-top" />
	</div>
}

const defaultPrelude = () => ({ lastCA: null, prelude: [], length: 0 });
export function MsgControlPanel() {
	const [hv, setHover] = useState<HoverStates>({ dragging: false, hoverQueue: false, showBin: false });
	const [prelude, setPrelude] = useState<PreludeInfo>(defaultPrelude());

	const [pools,] = useReplicant("pools", "ticker");
	const [bank,] = useReplicant("bank", "ticker");
	const [queue, setQueue] = useReplicant("queue", "ticker");
	const [current, setCurrent] = useReplicant("current", "ticker");
	// console.log(pools);

	if (!pools || !queue) return <h2>Not loaded messages</h2>;

	let poolsOrder = Object.keys(pools).filter(p => p != "archive");
	if ("archive" in pools) poolsOrder.push("archive");

	// Maintain prelude list
	if ((hv.dragging || hv.hoverQueue) && current !== undefined && current.text !== "") {
		if (prelude.length === 0) {
			// console.log("Setting length", queue!.msgs.length);
			setPrelude({ ...prelude, length: queue!.msgs.length });
		}
		if (prelude.lastCA === null) {	// Record current message as last if just started
			setPrelude({ ...prelude, lastCA: { id: current.msgID!, time: current.time } });
		} else if (prelude.prelude.length > queue!.msgs.length / 2) {
			setPrelude({ ...prelude, prelude: [] });	// Clear prelude if half of queue
		} else if (prelude.lastCA.id != current.msgID && prelude.lastCA.time != current.time) {
			// Add new message to prelude
			const lca = { id: current.msgID!, time: current.time };
			setPrelude({ ...prelude, lastCA: lca, prelude: [...prelude.prelude, lca] });
		}
	}
	// Reset prelude on dragging stop
	if (!hv.dragging && !hv.hoverQueue && prelude.prelude.length > 0) setPrelude(defaultPrelude());

	function onBeforeDragStart(start: BeforeDragStartEvent) {
		// Register drag start and show bin if dragging out of queue
		const source = start.operation.source;
		if (!source || !isSortable(source)) return;
		setHover({ ...hv, dragging: true, showBin: source.initialGroup === "queue" });
	}

	function onDragEnd(event: DragEndEvent) {
		// Reset bin + prelude
		setHover({ ...hv, dragging: false, showBin: false });
		setPrelude(defaultPrelude());

		// Trigger correct effect of the move
		const { source, target } = event.operation;
		if (event.canceled || !source || !isSortable(source) || !target) return;

		sendDragAndDropMove(
			String(source.initialGroup),
			source.initialIndex,
			String(isSortable(target) ? target.group : target.data.listId),
			isSortable(target) ? target.data.listId : target.data.index,
			queue!, pools!, prelude.prelude.length,
		);
	}



	// Fetch current message object from message bank
	const currentMsg = bank && current && current.msgID ? bank[current.msgID] : undefined;

	const queueContents = queue!.msgs.map(mid => bank![mid.id]);
	const queuePreludeMsgs = prelude.prelude.map(mid => bank![mid.id]);

	return (
		<div className="vstack" style={{ height: "100vh" }}>
			<div className='container-xxl h-0 flex-grow-1'>
				<BarIframe />
				<DragDropProvider>
					<DnDMonitor onDragEnd={onDragEnd} onBeforeDragStart={onBeforeDragStart} />
					<div className='d-flex gap-3 h-100'>
						<div className="w-50 overflow-auto sticky-top">
							{current && currentMsg && (<div className="p-2">
								<div className="hstack gap-3 card-ctrls message float-end">
									<Button variant="outline-primary" onClick={() => setCurrent({ ...current, pause: !current.pause })}>{current.pause ? <Play /> : <Pause />}</Button>
									<Button variant="outline-danger" onClick={() => confirm("Clear Queue?") && setQueue({ ...queue, msgs: [] } as Queue)}><ArrowCounterclockwise /></Button>
								</div>
								<CurrentMsg current={current} />
							</div>)}
							{queue && (<div className="p-2" onMouseEnter={() => setHover({ ...hv, hoverQueue: true })} onMouseLeave={() => setHover({ ...hv, hoverQueue: false })}>
								<h3>Queue</h3>
								<PoolComp id="queue" pool={queue} contents={queueContents} preludeInfo={prelude} prelude={queuePreludeMsgs} />
							</div>)}
						</div>
						<PoolsComp pools={pools} order={poolsOrder} bank={bank!} showBin={hv.showBin} />
					</div>
				</DragDropProvider>
			</div>
		</div>
	);
}

const root = createRoot(document.getElementById('root')!);
root.render(<MsgControlPanel />);
