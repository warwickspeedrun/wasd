import '@/common/uwcs-bootstrap.css';

import { createRoot } from 'react-dom/client';

import { CreateCommPointConnect } from '@/common/commpoint/login';
import listeners, { ListenerTypes } from '@/discord/messages';

import type { Replicants } from "@/discord/extension/discord";

const ControlForm = CreateCommPointConnect<ListenerTypes, Replicants>("discord", listeners, {
	appID: "Discord App ID",
	token: "Discord Bot Token",
	server: "Discord Server",
	scheduleChannel: "Schedule Channel",
	donationChannel: "Donations Channel",
} as const, { appID: "", token: "", server: "" }, { connected: "disconnected" });

const root = createRoot(document.getElementById('root')!);
root.render(<ControlForm />);
