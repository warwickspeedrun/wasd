import '@/common/uwcs-bootstrap.css';
import '@/common/custom.d.ts';
import '../assets/graphic.scss';
import '../overlay/overlay.graphic.scss';
import './break.scss';

import { createRoot } from 'react-dom/client';

import { useReplicant } from '@/common/react-hooks';
import { CurrentSong } from '@/music/dashboard/song';

import SpecialEffect from '../assets/specialeffect-dark.png';
import WASDKeys from '../assets/wasd-keys.svg';
import { CountdownComp } from './components/countdown';
import { Slides } from './components/slides';

function VR() {
    return <div style={{ height: "100%", width: "var(--bw)", backgroundColor: "var(--bs-heading-color)" }} />
}

export function Break() {
    const [custom,] = useReplicant("customBreakText", "wasd");

    return <div className='break h-100 d-flex h1'>
        <div className="sidebar p-5">
            <img src={WASDKeys} style={{ width: "75%" }} />
            <img src={SpecialEffect} style={{ width: "80%" }} />
            <CountdownComp />
            {!(custom?.disabled?.song) && <CurrentSong />}
        </div>
        <VR />
        <div className="main" style={{ fontSize: "0.9em" }}>
            <Slides />
        </div>
    </div>
}

const root = createRoot(document.getElementById('root')!);
root.render(<Break />);
