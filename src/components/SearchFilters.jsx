import { FaArrowDown, FaArrowUp } from 'react-icons/fa';
import { STATUS_LABELS, MODES, BOOL_FILTERS } from './beatmapsetHelpers';

const STATUSES = ['ranked', 'approved', 'loved', 'qualified', 'pending', 'graveyard', 'wip'];

const SORT_OPTIONS = [
    { value: 'ranked',     label: 'Ranked Date' },
    { value: 'updated',    label: 'Last Updated' },
    { value: 'submitted',  label: 'Submitted Date' },
    { value: 'title',      label: 'Title' },
    { value: 'artist',     label: 'Artist' },
    { value: 'creator',    label: 'Creator' },
    { value: 'bpm',        label: 'BPM' },
    { value: 'favourites', label: 'Favourites' },
    { value: 'difficulty', label: 'Difficulty' },
    { value: 'diffs',      label: 'Diff Count' },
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

const optionClass = (active) => {
    if (active) {
        return 'btn btn-sm py-0 px-2 rounded-pill btn-primary d-flex align-items-center gap-1';
    }
    return 'filter-option btn btn-sm py-0 px-2 rounded-pill border-0 text-white d-flex align-items-center gap-1';
};

const boolClass = (value) => {
    if (value === 'true') {
        return optionClass(true);
    }
    if (value === 'false') {
        return 'btn btn-sm py-0 px-2 rounded-pill btn-danger';
    }
    return optionClass(false);
};

const boolLabel = (label, value) => {
    if (value === 'false') {
        return `no ${label}`;
    }
    return label;
};

const FilterRow = ({ label, children }) => (
    <div className="d-sm-flex align-items-center mb-2">
        <div className="fw-bold text-primary flex-shrink-0 mb-1 mb-sm-0" style={{ width: 70 }}>{label}</div>
        <div className="d-flex flex-wrap gap-1">{children}</div>
    </div>
);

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

    const changeSort = (value) => {
        if (filters.sort === value) {
            let order = 'desc';
            if (filters.order === 'desc') {
                order = 'asc';
            }
            onChange({ order });
            return;
        }
        onChange({ sort: value, order: 'desc' });
    };

    let orderIcon = <FaArrowDown size={10} />;
    if (filters.order === 'asc') {
        orderIcon = <FaArrowUp size={10} />;
    }

    return (
        <div className="small">
            <FilterRow label="Status">
                <button type="button" className={optionClass(filters.status.length === 0)} onClick={() => onChange({ status: [] })}>Any</button>
                {STATUSES.map(s => (
                    <button key={s} type="button"
                        className={optionClass(filters.status.includes(s))}
                        onClick={() => toggleStatus(s)}
                    >{STATUS_LABELS[s]}</button>
                ))}
            </FilterRow>

            <FilterRow label="Mode">
                <button type="button" className={optionClass(filters.mode.length === 0)} onClick={() => onChange({ mode: [] })}>Any</button>
                {MODES.map(m => (
                    <button key={m.key} type="button"
                        className={optionClass(filters.mode.includes(m.key))}
                        onClick={() => toggleMode(m.key)}
                    >{m.icon}{m.label}</button>
                ))}
            </FilterRow>

            <FilterRow label="Options">
                {BOOL_FILTERS.map(b => (
                    <button key={b.key} type="button"
                        className={boolClass(filters.bools[b.key])}
                        onClick={() => cycleBool(b.key)}
                    >{boolLabel(b.label, filters.bools[b.key])}</button>
                ))}
            </FilterRow>

            <FilterRow label="Sort">
                {SORT_OPTIONS.map(o => (
                    <button key={o.value} type="button"
                        className={optionClass(filters.sort === o.value)}
                        onClick={() => changeSort(o.value)}
                    >
                        {o.label}
                        {filters.sort === o.value && orderIcon}
                    </button>
                ))}
            </FilterRow>
        </div>
    );
}