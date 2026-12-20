import { FaPlay, FaPause, FaPlus, FaCheck } from 'react-icons/fa';
import { OsuIcon, TaikoIcon, CatchIcon, ManiaIcon } from './modeIcons';

export const STATUS_LABELS = { ranked: 'Ranked', approved: 'Approved', qualified: 'Qualified', loved: 'Loved', pending: 'Pending', wip: 'WIP', graveyard: 'Graveyard' };
export const MODES = [
    { key: 'osu',    label: 'osu!',  icon: <OsuIcon /> },
    { key: 'taiko',  label: 'Taiko', icon: <TaikoIcon /> },
    { key: 'fruits', label: 'Catch', icon: <CatchIcon /> },
    { key: 'mania',  label: 'Mania', icon: <ManiaIcon /> },
];

export const BOOL_FILTERS = [
    { key: 'video',       label: 'Video' },
    { key: 'storyboard',  label: 'Storyboard' },
    { key: 'nsfw',        label: 'NSFW' },
    { key: 'spotlight',   label: 'Spotlight' },
    { key: 'featured',    label: 'Featured Artist' },
    { key: 'scoreable',   label: 'Scoreable' },
    { key: 'lazer',       label: 'Lazer Only' },
    { key: 'unavailable', label: 'Unavailable' },
    { key: 'dmca',        label: 'DMCA' },
    { key: 'deleted',     label: 'Deleted' },
    { key: 'downloaded',  label: 'Downloaded' },
];

// '' means any
const emptyBools = () => ({
    video: '', storyboard: '', nsfw: '', spotlight: '', featured: '', scoreable: '',
    lazer: '', unavailable: '', dmca: '', deleted: '', downloaded: 'true',
});

export const emptyFilters = () => ({
    status: ['ranked', 'approved', 'loved'], mode: [], bools: emptyBools(),
    sort: 'ranked', order: 'desc',
});

export const formatSize = (bytes) => (bytes / (1024 ** 2)).toFixed(2);

const BYTE_UNITS = ['B', 'KB', 'MB', 'GB', 'TB', 'PB'];

export const formatBytes = (bytes) => {
    let value = bytes;
    let unit = 0;
    while (value >= 1024 && unit < BYTE_UNITS.length - 1) {
        value = value / 1024;
        unit++;
    }
    return `${value.toFixed(2)} ${BYTE_UNITS[unit]}`;
};

export const formatCount = (value) => (value ?? 0).toLocaleString('en-US');

export const statusLabel = (set) => STATUS_LABELS[set.status] ?? 'Unknown';

// same as osu! cards
const RANKED_DATE_STATUSES = ['ranked', 'approved', 'qualified', 'loved'];

export const cardDate = (set) => {
    if (RANKED_DATE_STATUSES.includes(set.status)) {
        return { label: 'Ranked', date: set.ranked_date };
    }
    return { label: 'Updated', date: set.last_updated };
};

// osu! star rating colours, [up to stars, colour]
const STAR_COLOURS = [
    [1.25, '#4290fb']
    ,[2, '#4fc0ff']
    ,[2.5, '#4fffd5']
    ,[3.3, '#7cff4f']
    ,[4.2, '#f6f05c']
    ,[4.9, '#ff8068']
    ,[5.8, '#ff4e6f']
    ,[6.7, '#c645b8']
    ,[7.7, '#6563de']
    ,[9, '#18158e']
];

export const starStyle = (stars, borderRadius) => {
    let background = '#000000';
    for (const [upTo, colour] of STAR_COLOURS) {
        if (stars < upTo) {
            background = colour;
            break;
        }
    }

    let color = 'black';
    if (stars >= 6.5) {
        color = '#ffd966';
    }
    return { backgroundColor: background, color, borderRadius };
};

export const modeIcon = (mode) => {
    for (const m of MODES) {
        if (m.key === mode) {
            return m.icon;
        }
    }
    return null;
};

const modeOrder = (mode) => {
    for (let i = 0; i < MODES.length; i++) {
        if (MODES[i].key === mode) {
            return i;
        }
    }
    return MODES.length;
};

const compareBeatmaps = (a, b) => {
    const modeDiff = modeOrder(a.mode) - modeOrder(b.mode);
    if (modeDiff !== 0) {
        return modeDiff;
    }
    return (a.difficulty_rating ?? 0) - (b.difficulty_rating ?? 0);
};

export const sortedBeatmaps = (set) => {
    const beatmaps = [...(set.beatmaps ?? [])];
    beatmaps.sort(compareBeatmaps);
    return beatmaps;
};

export const isLazerOnly = (set) => {
    for (const beatmap of set.beatmaps ?? []) {
        if (beatmap.lazer_only) {
            return true;
        }
    }
    return false;
};

export const queueIcon = (queued, size) => {
    if (queued) {
        return <FaCheck size={size} />;
    }
    return <FaPlus size={size} />;
};

export const previewIcon = (playing, size) => {
    if (playing) {
        return <FaPause size={size} />;
    }
    return <FaPlay size={size} />;
};