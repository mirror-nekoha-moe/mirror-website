import { useState, useRef } from 'react';
import { FaStepBackward, FaStepForward, FaPlay, FaPause, FaVolumeUp, FaRedo, FaTimes } from 'react-icons/fa';
import { PreviewContext } from './previewContext';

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
        if (!next?.mirror?.downloaded) {
            return;
        }
        audioRef.current.src = `/api/media/${next.id}/preview`;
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

    let playIcon = <FaPause />;
    if (paused) {
        playIcon = <FaPlay />;
    }

    const buttonClass = 'btn btn-primary flex-shrink-0 d-flex align-items-center py-2 px-3 px-md-2';
    let repeatClass = 'btn btn-outline-primary flex-shrink-0 d-flex align-items-center py-2 px-3 px-md-2';
    if (repeat) {
        repeatClass = buttonClass;
    }

    let progress = 0;
    if (duration > 0) {
        progress = time / duration * 100;
    }

    const repeatButton = (
        <button class={repeatClass} title="Repeat" onClick={() => setRepeat(!repeat)}>
            <FaRedo />
        </button>
    );

    const volumeBar = (
        <>
            <FaVolumeUp class="text-primary flex-shrink-0" />
            <input
                type="range" min="0" max="1" step="0.01"
                value={volume}
                onChange={e => changeVolume(e.target.value)}
                class="form-range player-range"
                style={{ '--progress': `${volume * 100}%` }}
                title={`Volume: ${Math.round(volume * 100)}%`}
            />
        </>
    );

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
                <div class="sticky-bottom bg-body-tertiary player">
                    <div class="container py-2 d-flex flex-wrap align-items-center">
                        <div class="col col-md-3 d-flex align-items-center gap-2 overflow-hidden">
                            <img class="rounded-2 object-fit-cover flex-shrink-0" src={`https://assets.ppy.sh/beatmaps/${set.id}/covers/list.jpg`} width={48} height={48} alt="" />
                            <div class="lh-sm overflow-hidden">
                                <div class="text-white fw-bold text-truncate" title={set.title}>{set.title}</div>
                                <div class="text-primary text-truncate small" title={set.artist}>{set.artist}</div>
                            </div>
                        </div>

                        <div class="col-12 col-md-6 order-1 order-md-0 px-md-4 pt-2 pt-md-0 d-flex flex-column flex-md-column-reverse gap-2 gap-md-1">
                            <div class="d-flex align-items-center gap-2 small">
                                <span>{formatTime(time)}</span>
                                <input
                                    type="range" min="0" max={duration} step="0.1"
                                    value={time}
                                    onChange={e => seek(e.target.value)}
                                    class="form-range player-range"
                                    style={{ '--progress': `${progress}%` }}
                                    title="Seek"
                                />
                                <span>{formatTime(duration)}</span>
                            </div>
                            <div class="d-flex align-items-center justify-content-center gap-2">
                                <div class="col d-flex d-md-none">{repeatButton}</div>
                                <button class={buttonClass} title="Previous" onClick={() => playNeighbour(-1)}>
                                    <FaStepBackward />
                                </button>
                                <button class={buttonClass} title="Play / Pause" onClick={playPause}>
                                    {playIcon}
                                </button>
                                <button class={buttonClass} title="Next" onClick={() => playNeighbour(1)}>
                                    <FaStepForward />
                                </button>
                                <div class="col d-flex d-md-none align-items-center gap-2">{volumeBar}</div>
                            </div>
                        </div>

                        <div class="col-auto col-md-3 ps-2 d-flex align-items-center justify-content-end gap-2">
                            <div class="col-6 d-none d-md-flex align-items-center gap-2">{volumeBar}</div>
                            <div class="d-none d-md-flex">{repeatButton}</div>
                            <button class={buttonClass} title="Close" onClick={close}>
                                <FaTimes />
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </PreviewContext.Provider>
    );
}