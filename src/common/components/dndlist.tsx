import './dndlist.scss';

import { CSSProperties, useMemo, type JSX } from 'react';
import { GripVertical, Trash, XLg } from 'react-bootstrap-icons';
import Button from 'react-bootstrap/Button';
import InputGroup from 'react-bootstrap/InputGroup';

import { SortableKeyboardPlugin } from '@dnd-kit/dom/sortable';
import {
    BeforeDragStartEvent, DragDropProvider, DragEndEvent, useDragDropMonitor, useDroppable
} from '@dnd-kit/react';
import { useSortable } from '@dnd-kit/react/sortable';

import add from './add.svg';

export const DEFAULT_DND_TYPE = 'dnd-list-item';

export interface DnDProvided {
    innerRef: (element: Element | null) => void;
    draggableProps: {
        'data-dnd-over'?: boolean;
    };
    dragHandleProps: {
        ref: (element: Element | null) => void;
        role: 'button';
        tabIndex: 0;
    };
}

interface DnDBase<T> {
    id: string;
    data: T[];
    ids: string[];
    type?: string;
    tail?: JSX.Element;
}

interface DnDTransitionItemProps<T> {
    groupId: string;
    type: string;
    index: number;
    id: string;
    item: T;
    content: (provided: DnDProvided) => JSX.Element;
}

export function DnDItem<T>({ groupId, type, index, id, item, content }: DnDTransitionItemProps<T>) {
    const { ref, handleRef, isDropTarget } = useSortable({ id, index, group: groupId, type, accept: type, data: { listId: groupId, index, itemId: id }, plugins: [SortableKeyboardPlugin] });

    // Mimic existing props
    const provided: DnDProvided = { innerRef: ref, draggableProps: { 'data-dnd-over': isDropTarget || undefined }, dragHandleProps: { ref: handleRef, role: 'button', tabIndex: 0 } };
    return content(provided);
}

interface DndTransitionsListProps<T> extends DnDBase<T> {
    content: (index: number, id: string, item: T, provided: DnDProvided) => JSX.Element;
}

export function DnDTransitionsList<T>({
    id, ids, data, content, type, tail,
}: DndTransitionsListProps<T>) {
    const dndType = type ?? DEFAULT_DND_TYPE;
    const { ref, isDropTarget } = useDroppable({
        id: id,
        type: dndType,
        accept: dndType,
        collisionPriority: 0,
        data: { listId: id, index: data.length },
    });

    return (
        <div className="droppable vstack" ref={ref} data-dnd-over={isDropTarget || undefined}>
            {data.map((item, index) => {
                const itemId = ids[index];
                return (
                    <DnDItem
                        key={itemId}
                        groupId={id}
                        type={dndType}
                        index={index}
                        id={`${id}::${itemId}`}
                        item={item}
                        content={(provided) => content(index, itemId, item, provided)}
                    />
                );
            })}
            {tail}
        </div>
    );
}

// interface DnDDropTargetProps {
//     id: string;
//     index: number;
//     type?: string;
//     children: (ref: (element: Element | null) => void, isDropTarget: boolean) => JSX.Element;
// }

// export function DnDDropTarget({ id, index, type, children }: DnDDropTargetProps) {
//     const dndType = type ?? DEFAULT_DND_TYPE;
//     const { ref, isDropTarget } = useDroppable({
//         id,
//         type: dndType,
//         accept: dndType,
//         collisionPriority: 3,
//         data: { listId: id, index },
//     });

//     return children(ref, isDropTarget);
// }

type TDnDAction<T> = ((gid: string, index: number, id: string | null, before: T | null) => void);

interface DnDGroupListProps<T> extends DnDBase<T> {
    functions: {
        content: (gid: string, index: number, id: string, item: T) => JSX.Element;
        onHandle?: TDnDAction<T>;
        onRemove?: TDnDAction<T>;
    }
}

export function InsertHandle(props: { onClick: () => void, className?: string }) {
    return (
        <div className={`addBtn ${props.className ?? ""}`} onClick={props.onClick}>
            <img className="addIcon" src={add} />
        </div>
    )
}

export function DnDGroupList<T>(props: DnDGroupListProps<T>) {
    const newContent = (index: number, id: string, item: T, provided: DnDProvided) => {
        return <InputGroup className="m-1" ref={provided.innerRef} {...provided.draggableProps}>
            <div className="btn btn-outline-secondary grip" {...provided.dragHandleProps}><GripVertical /></div>
            {props.functions.onHandle && <InsertHandle
                onClick={() => props.functions.onHandle!(props.id, index, id, item)} />}

            {item ? props.functions.content(props.id, index, id, item) : `Unknown entry for ${props.id}::${id}`}

            {props.functions.onRemove && <Button variant="outline-secondary"
                onClick={() => props.functions.onRemove!(props.id, index, id, item)}><XLg /></Button>}
        </InputGroup>
    }
    return <div className="dnd-list m-2">
        <DnDTransitionsList {...props} content={newContent}
            tail={props.functions.onHandle && <InsertHandle className="position-relative mt-2" onClick={() => props.functions.onHandle!(props.id, props.data.length, null, null)} />}
        />
    </div>
}

export interface Icon {
    iconType: 'svg';
    name?: string;
    icon: string;
}
export interface GroupProps<T> extends DnDBase<T> {
    title?: string;
    icon?: Icon | undefined;
    original: string[];
}
type TDnDGroupAction<T> = ((gid: string, group: GroupProps<T>, index: number, id: string | null, item: T | null) => void);

interface GroupDnDProps<T> {
    group: GroupProps<T>;
    functions: {
        content: (gid: string, group: GroupProps<T>, index: number, id: string, item: T) => JSX.Element;
        onHandle?: TDnDGroupAction<T>;
        onRemove?: TDnDGroupAction<T>;
    }
}

function groupIcon(icon: Icon | undefined) {
    if (!icon) return;
    switch (icon.iconType) {
        case "svg":
            return <small dangerouslySetInnerHTML={{ __html: icon.icon }} />
    }
}

function GroupDnD<T>(props: GroupDnDProps<T>) {
    const functions: DnDGroupListProps<T>["functions"] = { content: (gid: string, index: number, id: string, item: T) => props.functions.content(gid, props.group, index, id, item) }
    if (props.functions.onHandle) functions.onHandle = (gid: string, index: number, id: string | null, item: T | null) => props.functions.onHandle!(gid, props.group, index, id, item);
    if (props.functions.onRemove) functions.onRemove = (gid: string, index: number, id: string | null, item: T | null) => props.functions.onRemove!(gid, props.group, index, id, item);

    return <div className="dnd-group">
        {(props.group.title || props.group.icon) &&
            <h4 className="mb-0">{groupIcon(props.group.icon)} {props.group.title}</h4>}
        <DnDGroupList {...props.group} functions={functions} />
    </div>
}

interface ColProps<T> {
    cid: string;
    title?: string;
    groups: GroupProps<T>[];
    functions: GroupDnDProps<T>["functions"];
    showBin?: boolean;
}

function ColDnD<T>(props: ColProps<T>) {
    return <div className="dnd-col w-50 h-100 overflow-auto position-relative p-2 pb-5">
        {props.title && <h2>{props.title}</h2>}
        {props.groups.map((g) => <GroupDnD key={g.id} group={g} functions={props.functions} />)}
        {props.showBin && <div className="trash"><Trash className="queue-trash" /></div>}
    </div>
}

interface TwoColProps<T> {
    left: ColProps<T>;
    right: ColProps<T>;
    onDragEnd: (event: DragEndEvent) => void;
    onBeforeDragStart?: (event: BeforeDragStartEvent) => void;
}

export function DnDMonitor({
    onDragEnd,
    onBeforeDragStart,
}: Pick<TwoColProps<unknown>, 'onDragEnd' | 'onBeforeDragStart'>) {
    const handlers = useMemo(() => ({ onDragEnd, onBeforeDragStart }), [onDragEnd, onBeforeDragStart]);
    useDragDropMonitor(handlers);

    return null;
}

export function TwoColDnD<T>(props: TwoColProps<T>) {
    return <div className="fill d-flex">
        <DragDropProvider>
            <DnDMonitor onDragEnd={props.onDragEnd} onBeforeDragStart={props.onBeforeDragStart} />
            <ColDnD {...props.left} />
            <ColDnD {...props.right} />
        </DragDropProvider>
    </div>
}
