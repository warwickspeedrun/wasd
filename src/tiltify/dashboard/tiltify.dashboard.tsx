import '@/common/uwcs-bootstrap.css';

import Form from 'react-bootstrap/Form';
import { createRoot } from 'react-dom/client';

import { CreateCommPointConnect } from '@/common/commpoint/login';
import { useReplicant } from '@/common/react-hooks';
import { listeners as WHListeners } from '@/tiltify-webhook/messages';
import { Status } from '@/types/schemas/tiltify';
import { Status as WHStatus } from '@/types/schemas/tiltify-webhook';

import listeners from '../messages';

const root = createRoot(document.getElementById('root')!);

const ControlForm = CreateCommPointConnect("tiltify", listeners, {
    clientID: "Client ID",
    clientSecret: "Client Secret",
    campaignID: "Campaign ID"
} as const, ({ status }: { status: Status }) => <>
    <div>Campaign Name: {status.campaignName}</div>
</>);

const WebhookControlForm = CreateCommPointConnect("tiltify-webhook", WHListeners, {
    webhookID: "Webhook ID",
    webhookSecret: "Webhook Signing ID",
    targetSubdomain: "Requested Subdomain (Optional, leave empty to not tunnel)"
} as const, function ({ status }: { status: WHStatus }) {
    const [login,] = useReplicant("login", "tiltify-webhook");
    return <>{status.connected == "connected" && login?.targetSubdomain &&
        <div className={status.url?.includes(login.targetSubdomain) ? "" : "text-danger"}>URL: {status.url || "Not Automatically Tunnelled"}</div>
    }</>;
});

function WebhookEnableDisable() {
    const [login, setLogin] = useReplicant("login", "tiltify-webhook");
    const [status,] = useReplicant("status", "tiltify-webhook");
    if (!login || !status) return;

    function toggle() {
        setLogin({ ...login, disabled: !(login?.disabled) });
        if (status?.connected) WHListeners.sendTo("disconnect");
    }

    return <>
        <Form.Switch className="m-3" label="Use Webhook" checked={!login.disabled} onClick={toggle} />
        {!login.disabled && <WebhookControlForm />}
    </>
}

root.render(<>
    <ControlForm />
    <WebhookEnableDisable />
</>);
