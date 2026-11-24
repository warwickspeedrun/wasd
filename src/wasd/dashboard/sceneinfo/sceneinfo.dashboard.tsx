import '../../../common/uwcs-bootstrap.css';

import { useEffect, useRef, useState } from 'react';
import Form from 'react-bootstrap/Form';
import { createRoot } from 'react-dom/client';
import { useReplicant } from 'use-nodecg';

import { SceneData, SceneInfo } from '@/types/schemas';

import type NodeCG from '@nodecg/types';
declare const nodecg: NodeCG.ServerAPI;


type Paths<T> =
  T extends object ? {
        [K in keyof T & string]:
          T[K] extends readonly (infer U)[]
            ? | K
              | `${K}[${number}]`
              | `${K}[${number}].${Paths<U>}`
            : T[K] extends object
              ? | K
                | `${K}.${Paths<T[K]>}`
              : K
      }[keyof T & string]
    : never;

type PathValue<
  T,
  P extends string
> =
  P extends `${infer K}.${infer Rest}`
    ? K extends keyof T
      ? PathValue<T[K], Rest>
      : never
    : P extends keyof T
      ? T[P]
      : never;

type EditablePrimitive = string | number | boolean;
type PathsOfType<
  T,
  TValue
> = {
  [P in Paths<T>]:
    PathValue<T, P> extends TValue
      ? P
      : never;
}[Paths<T>];


type NumberPaths<T> = PathsOfType<T, number>;

type BooleanPaths<T> = PathsOfType<T, boolean>;

type EditablePaths<T> =
  PathsOfType<T, EditablePrimitive>;

function parsePath(path: string): (string | number)[] {
    return path.replace(/\[(\d+)\]/g, ".$1")
               .split(".").filter(Boolean)
               .map(segment => /^\d+$/.test(segment) ? Number(segment) : segment);
}

function getValue<T, P extends Paths<T>>(base: T, path: Paths<T>): PathValue<T, P> {
    return parsePath(path).reduce((current: any, key: string | number) => current?.[key], base as any) as any;
}

export function setValue<T, P extends Paths<T>>(base: T, path: P, value: PathValue<T, P>): T {
    const parts = parsePath(path);

    let current: any = base;
    for (let i = 0; i < parts.length - 1; i++) {    // All but last part
        current = current[parts[i]];
    }
    current[parts[parts.length - 1]] = value;   // Use last part to index parent
    return base;
}

interface EditorArgs<T, P> {
  base: T,
  set: (t: T) => void,
  path: Paths<T>
}

function StringEditor<T, P extends PathsOfType<T, string>>({base, set, path}: EditorArgs<T, P>) {
    return <Form.Control value={getValue(base, path) as string} 
                        onChange={(e => set(setValue(base, path, e.target.value as PathValue<T, P>)))} />;
}

function NumberEditor<T, P extends PathsOfType<T, number>>({base, set, path}: EditorArgs<T, P>) {
    return <Form.Control value={getValue(base, path) as number} 
                        onChange={(e => Number.isNaN(Number(e.target.value)) || 
                                        set(setValue(base, path, e.target.value as PathValue<T, P>)))} />;
}

function BooleanEditor<T, P extends PathsOfType<T, boolean>>({base, set, path}: EditorArgs<T, P>) {
    return <Form.Check checked={getValue(base, path) as boolean} 
                        onChange={(e => Number.isNaN(Number(e.target.value)) || 
                                        set(setValue(base, path, e.target.checked as PathValue<T, P>)))} />;
}


function ScenePicker(props: {sceneData: SceneData, selected: string | undefined, setSelected: (s: string | undefined) => void }) {
    return <Form.Select value={props.selected} onChange={e => props.setSelected(e.target.value)}>
        <option value={undefined}>Select Scene</option>
        {Object.keys(props.sceneData).map(s => <option value={s}>{s}</option>)}
    </Form.Select>
}

function SceneEditor({ sceneInfo, setSceneInfo}: { sceneInfo: SceneInfo, setSceneInfo: (s: SceneInfo) => void }) {

    return <>
        Name: <StringEditor base={sceneInfo} path={"name"} set={setSceneInfo} />
        Hide Timer: <BooleanEditor base={sceneInfo} path={"hideTimer"} set={setSceneInfo} />
    </>

}

function MainForm() {
    const [sceneData, setSceneData] = useReplicant<SceneData>("sceneData", {});
    const [selected, setSelected] = useState<string | undefined>(undefined);

    if (!sceneData) return;
    return <div className="m-3 vstack gap-3">
        <ScenePicker sceneData={sceneData} selected={selected} setSelected={setSelected} />
        {selected && (selected in sceneData) && <SceneEditor sceneInfo={sceneData[selected]} setSceneInfo={s => { sceneData[selected] = s; setSceneData(sceneData) } } />}
        {selected && (selected in sceneData) && <pre>{JSON.stringify(sceneData[selected], null, 2)}</pre>}
    </div>
}


const root = createRoot(document.getElementById('root')!);
root.render(<MainForm />);
