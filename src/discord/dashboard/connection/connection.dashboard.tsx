import '@/common/uwcs-bootstrap.css';

import { createRoot } from 'react-dom/client';

import { CreateCommPointConnect } from '@/common/commpoint/login';
import listeners, { ListenerTypes } from '@/discord/messages';

const ControlForm = CreateCommPointConnect<ListenerTypes, "discord">("discord", listeners, {
	appID: "Discord App ID",
	token: "Discord Bot Token",
	server: "Discord Server",
	scheduleChannel: "Schedule Channel",
	donationChannel: "Donations Channel",
} as const);

const root = createRoot(document.getElementById('root')!);
root.render(<ControlForm />);
