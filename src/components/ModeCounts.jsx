import { OsuIcon, TaikoIcon, CatchIcon, ManiaIcon } from './modeIcons';

const MODE_COUNTS = [
    ['mode_osu_count', 'osu!standard', <OsuIcon />]
    ,['mode_taiko_count', 'osu!taiko', <TaikoIcon />]
    ,['mode_fruits_count', 'osu!catch', <CatchIcon />]
    ,['mode_mania_count', 'osu!mania', <ManiaIcon />]
];

export default function ModeCounts({ set }) {
    const counts = [];
    for (const [field, title, icon] of MODE_COUNTS) {
        const count = set.mirror?.[field];
        if (count > 0) {
            counts.push(
                <span key={field} className="d-flex align-items-center gap-1" title={title}>{icon}{count}</span>
            );
        }
    }
    return <>{counts}</>;
}