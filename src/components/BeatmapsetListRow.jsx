import { FaDownload, FaMusic } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import ModeCounts from './ModeCounts';
import { formatSize, statusLabel, previewIcon, queueIcon } from './beatmapsetHelpers';
import { useQueue } from './queueContext';
import { useUser } from './userContext';

export default function BeatmapsetListRow({ set, playing, onPreview }) {
    const queue = useQueue();
    const { user } = useUser();

    return (
        <div className="search-list-row d-flex align-items-center gap-2 gap-sm-3 pe-2 pe-sm-3 rounded-3 bg-body-tertiary overflow-hidden">
            <button className="search-list-thumb btn p-0 border-0 rounded-0 flex-shrink-0 d-flex align-items-center justify-content-center text-white"
                style={{ backgroundImage: `url('https://assets.ppy.sh/beatmaps/${set.id}/covers/list.jpg')` }}
                title="Preview"
                onClick={() => onPreview(set)}
            >
                {previewIcon(playing, 11)}
            </button>
            <Link className="flex-grow-1 text-decoration-none lh-sm" style={{ minWidth: 0 }} to={`/beatmapsets/${set.id}`}>
                <div className="text-white fw-bold text-truncate">{set.title}</div>
                <div className="small text-truncate">
                    <span className="text-primary">{set.artist}</span>
                    <span> mapped by {set.creator}</span>
                </div>
            </Link>
            <div className="d-none d-md-flex align-items-center justify-content-end gap-2 small flex-shrink-0" style={{ width: 150 }}>
                <ModeCounts set={set} />
            </div>
            <div className="d-none d-sm-block flex-shrink-0" style={{ width: 80 }}>
                <span className={`badge rounded-pill w-100 status-badge status-${set.status}`}>{statusLabel(set)}</span>
            </div>
            <div className="d-flex gap-1 flex-shrink-0">
                {set.mirror?.downloaded && (
                    <a className="btn btn-sm btn-primary py-0 d-flex align-items-center justify-content-center gap-1 flex-shrink-0"
                        style={{ minWidth: 95 }}
                        href={`/api/beatmapsets/${set.id}/download`}
                        title="Download"
                    >
                        <FaDownload size={11} />
                        <span className="small">{formatSize(set.mirror?.file_size)} MB</span>
                    </a>
                )}
                {set.mirror?.downloaded && user && (
                    <a className="btn btn-sm btn-primary py-0 px-2 flex-shrink-0 d-none d-sm-flex align-items-center" href={`/api/media/${set.id}/audio`} title="Download the full song">
                        <FaMusic size={11} />
                    </a>
                )}
                {set.mirror?.downloaded && (
                    <button className="btn btn-sm btn-primary py-0 px-2 flex-shrink-0 d-flex align-items-center" title="Add to download queue" onClick={() => queue.add(set)}>
                        {queueIcon(queue.isQueued(set), 11)}
                    </button>
                )}
                {!set.mirror?.downloaded && (
                    <span className="badge bg-danger flex-shrink-0 d-flex align-items-center justify-content-center" style={{ minWidth: 95 }} title="Not downloaded by the mirror yet">Not downloaded</span>
                )}
                <a className="btn btn-sm btn-primary py-0 flex-shrink-0 small" href={`osu://s/${set.id}`} title="osu!direct">
                    direct
                </a>
            </div>
        </div>
    );
}