import '@/common/uwcs-bootstrap.css';

import { FormEvent, useRef } from 'react';
import { FloatingLabel } from 'react-bootstrap';
import Badge from 'react-bootstrap/Badge';
import Button from 'react-bootstrap/Button';
import Form from 'react-bootstrap/Form';

import { ListenersT } from '@/common/messages';
import { useReplicant } from '@/common/react-hooks';
import { Configschema } from '@/types/schemas';

import { AllReps } from '../replicant-types';
import { CommPointBundles, ConnStatus, Messages } from './commpoint';

import type NodeCG from 'nodecg/types';
declare const nodecg: NodeCG.ClientAPI<Configschema>;

export function CommPointStatus({ status, bundle }: { status?: ConnStatus, bundle?: CommPointBundles }) {
    if (bundle) return <CommPointStatusFromBundle bundle={bundle} />
    switch (status) {
        case "connected": return <Badge bg="success">Connected</Badge>
        case "connecting": return <Badge bg="info">Connecting</Badge>
        case "retrying": return <Badge bg="info">Retrying</Badge>
        case "disconnected": return <Badge bg="danger">Disconnected</Badge>
        case "error": return <Badge bg="danger">Error</Badge>
    }
    return null;
}

function CommPointStatusFromBundle<B extends CommPointBundles>({ bundle }: { bundle: B }) {
    const [status,] = useReplicant("status", bundle);

    return <CommPointStatus status={status?.connected} />
}


export function CreateCommPointConnect<
    M extends Messages<R["login"]>,
    B extends CommPointBundles,
    R extends AllReps[B] = AllReps[B]
>(
    namespace: B,
    listeners: ListenersT<M>,
    fields: { [key in keyof Partial<R["login"]>]: string },
    ExtraStatus?: (props: { status: R["status"] }) => React.JSX.Element | undefined,
    transformLogin?: (login: Partial<R["login"]>) => void
) {
    function ConnectForm() {
        const [login,] = useReplicant("login", namespace);
        console.log(login);
        const refs = useRef<{ [key: string]: HTMLInputElement }>({});

        function connect(e: FormEvent) {
            e.preventDefault();

            let login: { [key: string]: string } = {};
            for (let key of Object.keys(fields)) {
                login[key] = String(refs.current[key].value);
            }
            if (transformLogin) transformLogin(login as Partial<R["login"]>);

            listeners.sendTo("connect", login as Partial<R["login"]>);
        }

        return <Form onSubmit={connect} className="vstack gap-3">
            {Object.keys(fields).map((key) => {
                const field = key as keyof R["login"] & string;
                return <FormInput key={field} field={field} label={fields[field]!} defaultValue={login ? String(login[field] || "") : ""} refs={refs} />;
            })}
            <Button type="submit">Connect</Button>
        </Form>
    }

    function FormInput(props: { field: string, label: string, defaultValue: string, refs: React.MutableRefObject<{ [key: string]: HTMLInputElement }> }) {
        return (
            <FloatingLabel className="flex-grow-1" controlId={props.field} label={props.label}>
                <Form.Control ref={(e: HTMLInputElement) => props.refs.current[props.field] = e} defaultValue={props.defaultValue} />
            </FloatingLabel>
        );
    }


    function DisconnectForm({ status }: { status: ConnStatus }) {
        function disconnect(e: FormEvent) {
            e.preventDefault();
            if (status != "connected" || confirm(`Are you sure you want to disconnect from ${namespace}?`)) {
                nodecg.log.info('Attempting to disconnect');
                listeners.sendTo("disconnect", undefined);
            }
        }

        return (
            <Form onSubmit={disconnect} className="vstack gap-3 mt-2">
                <Button variant="outline-danger" type="submit">{status == "connected" ? "Disconnect" : "Cancel"}</Button>
            </Form>
        )
    }


    function ControlForms() {
        const [status,] = useReplicant("status", namespace);

        const notConnecting = !status || status.connected === "disconnected" || status.connected === "error";
        return <div className="m-3">
            <div className="mb-3">
                Status: <CommPointStatus status={status?.connected} />
                {status && ExtraStatus && <ExtraStatus status={status} />}
            </div>
            {notConnecting ? <ConnectForm /> : <DisconnectForm status={status.connected} />}
        </div>
    }

    return ControlForms;
}
