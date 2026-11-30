import { STATUS_LABELS, MODES, BOOL_FILTERS } from './beatmapsetHelpers';

const STATUSES = ['ranked', 'approved', 'loved', 'qualified', 'pending', 'graveyard', 'wip'];

const SORT_OPTIONS = [
    { value: 'updated',    label: 'Last Updated' },
    { value: 'ranked',     label: 'Ranked Date' },
    { value: 'submitted',  label: 'Submitted Date' },
    { value: 'title',      label: 'Title' },
    { value: 'artist',     label: 'Artist' },
    { value: 'creator',    label: 'Creator' },
    { value: 'bpm',        label: 'BPM' },
    { value: 'favourites', label: 'Favourites' },
    { value: 'difficulty', label: 'Diff Count' },
    { value: 'size',       label: 'File Size' },
    { value: 'plays',      label: 'Play Count' },
    { value: 'rating',     label: 'Rating' },
    { value: 'id',         label: 'ID' },
];

const toggleInList = (list, value) => {
    if (list.includes(value)) {
        return list.filter(x => x !== value);
    }
    return [...list, value];
};

const chipClass = (active) => {
    if (active) {
        return 'btn btn-sm py-0 px-2 d-flex align-items-center gap-2 btn-primary';
    }
    return 'btn btn-sm py-0 px-2 d-flex align-items-center gap-2 btn-outline-primary';
};

const boolClass = (value) => {
    if (value === 'true') {
        return 'btn btn-sm py-0 px-2 btn-primary';
    }
    if (value === 'false') {
        return 'btn btn-sm py-0 px-2 btn-danger';
    }
    return 'btn btn-sm py-0 px-2 btn-outline-primary';
};

const boolLabel = (label, value) => {
    if (value === 'true') {
        return `${label}: yes`;
    }
    if (value === 'false') {
        return `${label}: no`;
    }
    return label;
};

export default function SearchFilters({ filters, onChange }) {
    const toggleStatus = s => onChange({ status: toggleInList(filters.status, s) });
    const toggleMode   = m => onChange({ mode: toggleInList(filters.mode, m) });

    // any, then yes, then no
    const cycleBool = (key) => {
        let next = '';
        if (filters.bools[key] === '') {
            next = 'true';
        }
        if (filters.bools[key] === 'true') {
            next = 'false';
        }
        onChange({ bools: { ...filters.bools, [key]: next } });
    };

    return (
        <div className="card p-2 small">
            <div className="d-flex flex-wrap align-items-center gap-1 mb-2">
                <span className="text-white" style={{ width: 60 }}>Status</span>
                {STATUSES.map(s => (
                    <button key={s} type="button"
                        className={chipClass(filters.status.includes(s))}
                        onClick={() => toggleStatus(s)}
                    >{STATUS_LABELS[s]}</button>
                ))}
            </div>

            <div className="d-flex flex-wrap align-items-center gap-1 mb-2">
                <span className="text-white" style={{ width: 60 }}>Mode</span>
                {MODES.map(m => (
                    <button key={m.key} type="button"
                        className={chipClass(filters.mode.includes(m.key))}
                        onClick={() => toggleMode(m.key)}
                    >{m.icon}{m.label}</button>
                ))}
            </div>

            <div className="d-flex flex-wrap align-items-center gap-1 mb-2">
                <span className="text-white" style={{ width: 60 }}>Options</span>
                {BOOL_FILTERS.map(b => (
                    <button key={b.key} type="button"
                        className={boolClass(filters.bools[b.key])}
                        onClick={() => cycleBool(b.key)}
                    >{boolLabel(b.label, filters.bools[b.key])}</button>
                ))}
            </div>

            <div className="d-flex flex-wrap align-items-center gap-1">
                <span className="text-white" style={{ width: 60 }}>Sort</span>
                <select className="form-select form-select-sm py-0 w-auto"
                    value={filters.sort} onChange={e => onChange({ sort: e.target.value })}>
                    {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
                <select className="form-select form-select-sm py-0 w-auto"
                    value={filters.order} onChange={e => onChange({ order: e.target.value })}>
                    <option value="desc">Descending</option>
                    <option value="asc">Ascending</option>
                </select>
            </div>
        </div>
    );
}