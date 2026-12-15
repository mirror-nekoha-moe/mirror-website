import { useState } from 'react';
import { FaTimes, FaDownload } from 'react-icons/fa';
import { QueueContext } from './queueContext';
import { formatSize } from './beatmapsetHelpers';

const ZIP_SIZE = 100;

export default function QueueProvider({ children }) {
    const [sets, setSets] = useState([]);

    const isQueued = (set) => sets.some(s => s.id === set.id);

    const add = (set) => {
        if (isQueued(set) || !set.mirror?.downloaded) {
            return;
        }
        setSets(prev => [...prev, set]);
    };

    const addAll = (list) => {
        const added = [];
        for (const set of list) {
            if (!isQueued(set) && set.mirror?.downloaded) {
                added.push(set);
            }
        }
        setSets(prev => [...prev, ...added]);
    };

    const remove = (set) => {
        setSets(prev => prev.filter(s => s.id !== set.id));
    };

    const clear = () => {
        setSets([]);
    };

    const zips = [];
    for (let start = 0; start < sets.length; start += ZIP_SIZE) {
        const part = sets.slice(start, start + ZIP_SIZE);
        let bytes = 0;
        const ids = [];
        for (const set of part) {
            bytes += set.mirror?.file_size ?? 0;
            ids.push(set.id);
        }
        zips.push({ url: `/api/zip?ids=${ids.join(',')}`, count: part.length, bytes });
    }

    return (
        <QueueContext.Provider value={{ add, addAll, isQueued }}>
            {children}
            {sets.length > 0 && (
                <button type="button" className="btn btn-primary position-fixed top-50 end-0 translate-middle-y z-3 rounded-end-0" data-bs-toggle="offcanvas" data-bs-target="#download-queue">
                    Queue ({sets.length})
                </button>
            )}
            <div className="offcanvas offcanvas-end" tabIndex="-1" id="download-queue">
                <div className="offcanvas-header">
                    <div className="h5 mb-0">Download Queue</div>
                    <button type="button" className="btn-close" data-bs-dismiss="offcanvas" aria-label="Close" />
                </div>
                <div className="offcanvas-body d-flex flex-column gap-3 small">
                    {sets.length === 0 && (
                        <div>Nothing queued yet. Use the + button on a beatmapset to add it.</div>
                    )}

                    {zips.length > 0 && (
                        <div className="d-flex flex-wrap gap-2">
                            {zips.map((zip, i) => (
                                <a key={zip.url} className="btn btn-sm btn-success d-flex align-items-center gap-2" href={zip.url}>
                                    <FaDownload size={11} />
                                    <span>Zip {i + 1}: {zip.count} sets, {formatSize(zip.bytes)} MB</span>
                                </a>
                            ))}
                            <button className="btn btn-sm btn-primary" onClick={clear}>Clear</button>
                        </div>
                    )}

                    {sets.length > 0 && (
                        <div className="d-flex flex-column gap-1">
                            {sets.map(set => (
                                <div key={set.id} className="d-flex align-items-center gap-2">
                                    <div className="text-truncate flex-grow-1">
                                        <span className="text-white">{set.title}</span>
                                        <span className="text-primary ms-2">{set.artist}</span>
                                    </div>
                                    <button className="btn btn-sm btn-danger py-0 px-1 d-flex align-items-center" title="Remove" onClick={() => remove(set)}>
                                        <FaTimes size={11} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </QueueContext.Provider>
    );
}