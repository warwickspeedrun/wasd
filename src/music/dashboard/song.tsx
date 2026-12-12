import './song.scss';

import { CSSProperties } from 'react';
import ReactCSSTransitionReplace from 'react-css-transition-replace';
import { Textfit } from 'react-textfit';

import { useReplicant } from '@/common/react-hooks';

export function CurrentSong({ height, maxFontSize }: { height?: number, maxFontSize?: number }) {
    const [track,] = useReplicant("musicData", "music");
    const [status,] = useReplicant("status", "music");

    if (!status || status.connected != "connected" || !status.playing || !track) return null;

    return <div className="song-outer card" style={{ "--art-height": `${height || 150}px` } as CSSProperties}>
        <ReactCSSTransitionReplace transitionName="fade-wait" transitionEnterTimeout={1000} transitionLeaveTimeout={1000} className="w-100">
            <div key={track.title} className="song fw-semibold">
                <div className="art">
                    {track.artwork && <img src={track.artwork} />}
                </div>
                <Textfit mode="multi" max={maxFontSize || 32} className="details">
                    <span className="name">{track.title}</span>
                    <p className="artist mb-0">{track.artist}</p>
                </Textfit>
            </div>
        </ReactCSSTransitionReplace>
    </div>
}