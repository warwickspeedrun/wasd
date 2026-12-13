import '@/common/uwcs-bootstrap.css';
import './people.scss';

import { isSortable } from '@dnd-kit/react/sortable';
import type { BeforeDragStartEvent, DragEndEvent } from '@dnd-kit/react';
import { useState } from 'react';
import { PenFill } from 'react-bootstrap-icons';
import Button from 'react-bootstrap/Button';
import InputGroup from 'react-bootstrap/InputGroup';
import { createRoot } from 'react-dom/client';

import { GroupProps, TwoColDnD } from '@/common/components/dndlist';
import Editable from '@/common/components/editable';
import { useReplicant } from '@/common/react-hooks';
import { Category, Person } from '@/types/schemas';

import { sendTo, sendToF } from '../../messages';
import { EditModal } from './editPerson';

function ControlButtons() {
	const [v,] = useReplicant("timerChangesDisabled", "nodecg-speedcontrol");
	const [config,] = useReplicant("config", "wasd");

	if (!config || v === undefined) return null;
	return <InputGroup className="p-2 w-100 bg-body" style={{ position: "absolute", bottom: 0, zIndex: 999 }} >
		<Button onClick={sendToF("loadRunners", { code: config.oengusShortcode, slug: config.oengusScheduleSlug })}>Refresh Runners</Button>
		<Editable textClasses="input-group-text" text={config.oengusShortcode ?? ""} setText={(v) => config!.oengusShortcode = v} type="multi" />
		<Editable textClasses="input-group-text" text={config.oengusScheduleSlug ?? ""} setText={(v) => config!.oengusScheduleSlug = v} type="multi" />
	</InputGroup >
}


function PersonContent({ id, person, onClick }: { id: string, person: Person, onClick: () => void }) {
	return <div className="editable input-group-text" onClick={onClick}>
		{person.name} <PenFill className="icon" />
	</div>
}

function onDragEnd(event: DragEndEvent, people: Record<string, Category>) {
	if (event.canceled) return;
	const { source, target } = event.operation;
	if (!source || !isSortable(source) || !target) return;

	const sourceId = source.initialGroup;
	const destinationId = isSortable(target) ? target.group : target.data.listId;
	const destinationIndex = isSortable(target) ? target.index : target.data.index;
	if (typeof sourceId !== "string" || typeof destinationId !== "string" || typeof destinationIndex !== "number") return;

	const sourceAll = sourceId === "all";
	const targetAll = destinationId === "all";
	const person = people[sourceId].people[source.initialIndex];
	if (sourceAll == targetAll) {	// Move if all->all or other->other
		sendTo("move", { person: person,
			sourceCat: sourceId, sourceIndex: source.initialIndex,
			targetCat: destinationId, targetIndex: destinationIndex });
	} else if (sourceAll) {	// If all->other, add
		sendTo("add", { person: person, category: destinationId, index: destinationIndex });
	} else if (targetAll) {
		sendTo("remove", { person: person, category: sourceId });
	}
}


export function PeoplePanel() {
	const [people,] = useReplicant("people", "people");
	const [peopleBank, setPeopleBank] = useReplicant("peopleBank", "people");
	const [editPerson, setEditPerson] = useState<string | null>(null);
	const [hv, setHover] = useState({ dragging: false, showBin: false });

	if (!people || !peopleBank) return;

	function changePersonProp(id: string, person: Person) {
		console.log(id, person);
		setPeopleBank({ ...peopleBank, id: person });
	}

	function genGroupArgs(gid: string, group: Category): GroupProps<Person> {
		return {
			title: group.name, id: gid,
			icon: group.icon,
			original: group.people, ids: group.people,
			data: group.people.map(id => peopleBank![id]),
		}
	}


	function content(gid: string, group: GroupProps<Person>, index: number, id: string, item: Person) {
		return <PersonContent id={id} person={item} onClick={() => setEditPerson(id)} />
	}

	function onHandle(gid: string, group: GroupProps<Person>, index: number, id: string | null, item: Person | null) {
		(sendTo("new", { category: group.id, index: index }) as Promise<string>).then(newID => setEditPerson(newID));
	}

	function onRemove(gid: string, group: GroupProps<Person>, index: number, id: string | null, item: Person | null) {
		if (!id) return;
		if (gid !== "all") sendTo("remove", { person: id, category: group.id });
		else if (confirm(`Remove ${item ? item.name : id} from all groups?`)) sendTo("delete", { person: id });
	}
	function onBeforeDragStart(start: BeforeDragStartEvent) {
		// Register drag start and show bin if dragging out of queue
		const source = start.operation.source;
		if (!source || !isSortable(source)) return;
		setHover({ dragging: true, showBin: source.initialGroup !== "all" });
	}
	return <div>
		<ControlButtons />
		{people && peopleBank && <TwoColDnD
			left={{
				cid: "pool", groups: [genGroupArgs("all", people.all)],
				functions: { content, onHandle, onRemove },
				showBin: hv.showBin
			}}
			right={{
				cid: "assignments",
				groups: Object.entries(people).filter(([gid, g]) => gid !== "all").map(([gid, group]) => genGroupArgs(gid, group)),
				functions: { content, onHandle, onRemove }
			}}
			onDragEnd={(r) => {
				setHover({ dragging: false, showBin: false });
				onDragEnd(r, people!);
			}}
			onBeforeDragStart={onBeforeDragStart}
		/>}
		{editPerson && <EditModal pid={editPerson} editPerson={peopleBank![editPerson]} closeEdit={() => setEditPerson(null)} changePersonProp={changePersonProp} />}
	</div>
}

const root = createRoot(document.getElementById('root')!);
root.render(<PeoplePanel />);
