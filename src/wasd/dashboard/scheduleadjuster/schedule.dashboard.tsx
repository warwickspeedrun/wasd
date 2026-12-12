import '@/common/uwcs-bootstrap.css';

import Form from 'react-bootstrap/Form';
import { createRoot } from 'react-dom/client';

import Editable from '@/common/components/editable';
import { useReplicant } from '@/common/react-hooks';

function ScheduleAdjuster() {
	const [state,] = useReplicant("streamState", "wasd");
	const [config, setConfig] = useReplicant("config", "wasd");
	if (!state || !config) return;

	return <div className="m-3">
		<Editable text={String(state.minsBehind || 0)} preview={String(Math.abs(state.minsBehind || 0))} setText={(v) => state.minsBehind = Number(v)} prefix={state.minsBehind && state.minsBehind > 0 ? "Behind" : "Ahead"} container={true} /><br />
		<Form.Check type="switch" className="d-inline-block ms-3" checked={config.updateMinsBehind}
			label="Auto-Update Mins Behind" onChange={() => setConfig({ ...config, updateMinsBehind: !config.updateMinsBehind })} />
	</div>
}


const root = createRoot(document.getElementById('root')!);
root.render(<ScheduleAdjuster />);
