import { FaPause, FaVolumeUp } from 'react-icons/fa';

export default function PreviewPlayer({ set, volume, onPause, onVolume }) {
    const percent = Math.round(volume * 100);

    return (
        <div className="position-fixed bottom-0 end-0 bg-body-tertiary border-top border-secondary px-3 py-2 d-flex align-items-center gap-3" style={{ zIndex: 1050, maxWidth: '100vw' }}>
            <button
                className="btn btn-sm btn-primary flex-shrink-0 d-flex align-items-center"
                title="Pause preview"
                onClick={onPause}
            >
                <FaPause size={12} />
            </button>
            <div className="flex-grow-1 small text-truncate">
                <span className="text-white fw-semibold">{set?.title}</span>
                {set?.artist && <span className="text-primary ms-2">{set.artist}</span>}
            </div>
            <FaVolumeUp className="text-primary flex-shrink-0 d-none d-sm-block" size={13} />
            <input
                type="range" min="0" max="1" step="0.01"
                value={volume}
                onChange={e => onVolume(e.target.value)}
                className="form-range flex-shrink-0 d-none d-sm-block"
                style={{ width: 100 }}
                title={`Preview volume: ${percent}%`}
            />
            <span className="text-primary small flex-shrink-0 d-none d-sm-inline">{percent}%</span>
        </div>
    );
}