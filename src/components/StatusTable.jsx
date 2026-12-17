import { MODES, STATUS_LABELS, formatBytes, formatCount } from './beatmapsetHelpers';

export default function StatusTable({ stats }) {
    const bars = [];
    const rows = [];
    const blocks = [];

    for (const [status, label] of Object.entries(STATUS_LABELS)) {
        const total = Number(stats[`${status}_count`] ?? 0);
        const missing = Number(stats[`missing_beatmapsets_${status}`] ?? 0);
        const size = Number(stats[`size_${status}`] ?? 0);
        const percent = size / Number(stats.total_size) * 100;

        bars.push(
            <div key={status}
                className={`status-${status}`}
                style={{ width: `${percent}%` }}
                title={`${label}: ${formatBytes(size)}`}
            />
        );

        const badge = <span className={`badge rounded-pill status-badge status-${status}`}>{label}</span>;
        const modes = MODES.map(mode => ({
            ...mode,
            count: formatCount(Number(stats[`${mode.key}_bm_${status}_count`] ?? 0)),
        }));

        rows.push(
            <tr key={status}>
                <td>{badge}</td>
                <td className="text-end text-primary fw-bold">{formatCount(total - missing)}</td>
                <td className="text-end">{formatCount(missing)}</td>
                <td className="text-end">{formatBytes(size)}</td>
                {modes.map(mode => (
                    <td key={mode.key} className="text-end">{mode.count}</td>
                ))}
            </tr>
        );

        blocks.push(
            <div key={status} className="bg-body rounded p-2 d-flex flex-column gap-2">
                <div className="d-flex justify-content-between align-items-center">
                    {badge}
                    <span><span className="text-primary fw-bold">{formatCount(total - missing)}</span> Sets</span>
                </div>
                <div className="d-flex justify-content-between small">
                    <span>{formatCount(missing)} Missing</span>
                    <span>{formatBytes(size)}</span>
                </div>
                <div className="d-flex justify-content-between small">
                    {modes.map(mode => (
                        <span key={mode.key} className="d-flex align-items-center gap-1" title={mode.label}>{mode.icon} {mode.count}</span>
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="card">
            <div className="card-body">
                <p className="h5 card-title">What we have</p>
                <div className="progress bg-transparent gap-1 rounded-pill mb-3">{bars}</div>
                <div className="d-flex d-lg-none flex-column gap-2 mb-3">{blocks}</div>
                <table className="table table-borderless align-middle text-nowrap mb-2 d-none d-lg-table">
                    <thead>
                        <tr>
                            <th>Status</th>
                            <th className="text-end">Beatmapsets</th>
                            <th className="text-end">Missing</th>
                            <th className="text-end">Size</th>
                            {MODES.map(mode => (
                                <th key={mode.key} className="text-end">{mode.icon} {mode.label}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>{rows}</tbody>
                </table>
                <div className="small">Beatmapsets and size, count downloaded maps only, the modes count every difficulty in the database.</div>
                <div className="small">
                    If you encounter missing maps (deleted/download disabled) you want added to the mirror, contact me on <a href="https://discord.gg/QNCmZBqwBQ" target="_blank">Discord</a>.
                </div>
            </div>
        </div>
    );
}