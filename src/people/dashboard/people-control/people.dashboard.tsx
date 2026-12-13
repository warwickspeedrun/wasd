import '@/common/uwcs-bootstrap.css';
import './people.scss';

import { useState } from 'react';
import { DragStart, DropResult } from 'react-beautiful-dnd';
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

function onDragEnd({ source, destination }: DropResult, src: Category, dest: Category) {
	if (!destination) return;

	const person = src.people[source.index];
	const sourceAll = source.droppableId === "all";
	const targetAll = destination.droppableId === "all"
	if (sourceAll == targetAll) {	// Move if all->all or other->other
		sendTo("move", { person: person,
			sourceCat: source.droppableId, sourceIndex: source.index, 
			targetCat: destination.droppableId, targetIndex: destination.index });
	} else if (sourceAll) {	// If all->other, add
		sendTo("add", { person: person, category: destination.droppableId, index: destination.index });
	} else if (targetAll) {
		sendTo("remove", { person: person, category: source.droppableId });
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
	function onBeforeDragStart(start: DragStart) {
		// Register drag start and show bin if dragging out of queue
		setHover({ dragging: true, showBin: start.source.droppableId !== "all" });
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
				if (r.destination) onDragEnd(r, people![r.source.droppableId], people![r.destination.droppableId])
			}}
			onBeforeDragStart={onBeforeDragStart}
		/>}
		{editPerson && <EditModal pid={editPerson} editPerson={peopleBank![editPerson]} closeEdit={() => setEditPerson(null)} changePersonProp={changePersonProp} />}
	</div>
}

const root = createRoot(document.getElementById('root')!);
root.render(<PeoplePanel />);
