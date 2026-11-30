import { useState, useRef } from 'react';
import { FaStepBackward, FaStepForward, FaPlay, FaPause, FaVolumeUp, FaRedo, FaTimes } from 'react-icons/fa';
import { PreviewContext } from './previewContext';

const toHttps = (url) => {
    if (url.startsWith('//')) {
        return `https:${url}`;
    }
    return url;
};

const formatTime = (seconds) => {
    const total = Math.floor(seconds);
    const minutes = Math.floor(total / 60);
    const rest = String(total % 60).padStart(2, '0');
    return `${minutes}:${rest}`;
};

export default function PreviewProvider({ children }) {
    const audioRef = useRef(null);
    const [set, setSet] = useState(null);
    const [playlist, setPlaylist] = useState([]);
    const [paused, setPaused] = useState(true);
    const [time, setTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [volume, setVolume] = useState(0.1);
    const [repeat, setRepeat] = useState(false);

    const play = (next) => {
        if (!next?.preview_url) {
            return;
        }
        audioRef.current.src = toHttps(next.preview_url);
        audioRef.current.volume = volume;
        audioRef.current.play().catch(() => {});
        setSet(next);
    };

    const playPause = () => {
        if (audioRef.current.paused) {
            audioRef.current.play().catch(() => {});
        } else {
            audioRef.current.pause();
        }
    };

    const toggle = (next, list) => {
        setPlaylist(list);
        if (set?.id === next.id) {
            playPause();
        } else {
            play(next);
        }
    };

    const playNeighbour = (step) => {
        const index = playlist.findIndex(s => s.id === set.id);
        play(playlist[index + step]);
    };

    const isPlaying = (other) => !paused && set?.id === other.id;

    const close = () => {
        audioRef.current.pause();
        setSet(null);
    };

    const changeVolume = (value) => {
        const level = parseFloat(value);
        audioRef.current.volume = level;
        setVolume(level);
    };

    const seek = (value) => {
        audioRef.current.currentTime = parseFloat(value);
    };

    let playIcon = <FaPause size={12} />;
    if (paused) {
        playIcon = <FaPlay size={12} />;
    }

    let repeatClass = 'btn btn-sm btn-outline-primary flex-shrink-0 d-flex align-items-center';
    if (repeat) {
        repeatClass = 'btn btn-sm btn-primary flex-shrink-0 d-flex align-items-center';
    }

    const buttonClass = 'btn btn-sm btn-primary flex-shrink-0 d-flex align-items-center';

    return (
        <PreviewContext.Provider value={{ toggle, isPlaying }}>
            {children}
            <audio
                ref={audioRef}
                loop={repeat}
                onPlay={() => setPaused(false)}
                onPause={() => setPaused(true)}
                onTimeUpdate={e => setTime(e.target.currentTime)}
                onLoadedMetadata={e => setDuration(e.target.duration)}
            />
            {set && (
                <div className="position-fixed bottom-0 start-0 end-0 d-flex justify-content-center justify-content-md-end pe-none" style={{ zIndex: 1050 }}>
                    <div className="pe-auto bg-body-tertiary border border-bottom-0 border-secondary-subtle shadow px-3 py-2 d-flex align-items-center gap-2 gap-sm-3"
                        style={{ width: 750, maxWidth: '100%' }}
                    >
                        <button className={buttonClass} title="Previous" onClick={() => playNeighbour(-1)}>
                            <FaStepBackward size={12} />
                        </button>
                        <button className={buttonClass} title="Play / Pause" onClick={playPause}>
                            {playIcon}
                        </button>
                        <button className={buttonClass} title="Next" onClick={() => playNeighbour(1)}>
                            <FaStepForward size={12} />
                        </button>

                        <div className="flex-grow-1 small" style={{ minWidth: 0 }}>
                            <div className="text-truncate lh-sm">
                                <span className="text-white fw-semibold">{set.title}</span>
                                <span className="text-primary ms-2">{set.artist}</span>
                            </div>
                            <input
                                type="range" min="0" max={duration} step="0.1"
                                value={time}
                                onChange={e => seek(e.target.value)}
                                className="form-range"
                                title="Seek"
                            />
                        </div>

                        <span className="text-white small flex-shrink-0">{formatTime(time)} / {formatTime(duration)}</span>

                        <FaVolumeUp className="text-primary flex-shrink-0 d-none d-sm-block" size={13} />
                        <input
                            type="range" min="0" max="1" step="0.01"
                            value={volume}
                            onChange={e => changeVolume(e.target.value)}
                            className="form-range flex-shrink-0 d-none d-sm-block"
                            style={{ width: 80 }}
                            title={`Volume: ${Math.round(volume * 100)}%`}
                        />

                        <button className={repeatClass} title="Repeat" onClick={() => setRepeat(!repeat)}>
                            <FaRedo size={12} />
                        </button>
                        <button className={buttonClass} title="Close" onClick={close}>
                            <FaTimes size={12} />
                        </button>
                    </div>
                </div>
            )}
        </PreviewContext.Provider>
    );
}