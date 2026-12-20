import dayjs from 'dayjs';
import { Link } from 'react-router-dom';
import { FaDownload, FaHeart, FaRegPlayCircle, FaVideoSlash, FaRegCalendar, FaMusic } from 'react-icons/fa';
import StarBadges from './StarBadges';
import ModeCounts from './ModeCounts';
import { formatSize, formatCount, statusLabel, cardDate, starStyle, modeIcon, sortedBeatmaps, isLazerOnly, previewIcon, queueIcon } from './beatmapsetHelpers';
import { useQueue } from './queueContext';
import { useUser } from './userContext';

export default function BeatmapsetCard({ set, playing, onPreview }) {
    const queue = useQueue();
    const { user } = useUser();
    let wrapClass = 'beatmapset-card-wrap position-relative h-100';
    let title = set.title;
    if (!set.user_id) {
        wrapClass += ' missing-metadata';
        title = 'Processing Metadata...';
    }

    let previewTitle = 'Preview';
    if (playing) {
        previewTitle = 'Pause';
    }

    const date = cardDate(set);
    const coverImage = `linear-gradient(90deg, rgba(20,20,30,0.95) 20%, rgba(20,20,30,0.6)), url('https://assets.ppy.sh/beatmaps/${set.id}/covers/cover.jpg')`;

    const handlePreview = (e) => {
        e.preventDefault();
        e.stopPropagation();
        onPreview(set);
    };

    return (
        <div className={wrapClass}>
            <div className="beatmapset-card-hoverable position-relative h-100 d-flex rounded-3 border border-secondary-subtle overflow-hidden bg-body-tertiary">
                <Link to={`/beatmapsets/${set.id}`} className="stretched-link" aria-label={set.title} />

                <div className="beatmapset-card-bg flex-shrink-0 d-flex"
                    style={{ width: 120, minHeight: 120, backgroundImage: `url('https://assets.ppy.sh/beatmaps/${set.id}/covers/list@2x.jpg')` }}
                >
                    {set.mirror?.downloaded && (
                        <button className="card-thumb-play w-100 border-0 d-flex align-items-center justify-content-center text-white position-relative"
                            style={{ zIndex: 2 }}
                            title={previewTitle}
                            onClick={handlePreview}
                        >
                            {previewIcon(playing, 22)}
                        </button>
                    )}
                </div>

                <div className="beatmapset-card-bg flex-grow-1 d-flex flex-column gap-1 px-3 py-2 small"
                    style={{ minWidth: 0, backgroundImage: coverImage }}
                >
                    <div className="lh-sm">
                        <div className="d-flex align-items-start gap-2">
                            <div className="fw-bold fs-6 text-truncate flex-grow-1">
                                <span className="text-white map-title">{title}</span>
                            </div>
                            {set.nsfw && (
                                <span className="badge rounded-pill bg-danger">NSFW</span>
                            )}
                            {set.storyboard && (
                                <span className="badge rounded-pill bg-warning text-black">Storyboard</span>
                            )}
                            {isLazerOnly(set) && (
                                <span className="badge rounded-pill bg-pink text-black">Lazer Only</span>
                            )}
                            <StarBadges set={set} />
                        </div>
                        <div className="text-primary text-truncate">{set.artist}</div>
                        <div className="text-truncate">
                            <span>mapped by </span>
                            <a className="text-decoration-none position-relative fw-semibold text-white" style={{ zIndex: 2 }} href={`https://osu.ppy.sh/users/${set.user_id}`} target="_blank">
                                {set.creator}
                            </a>
                        </div>
                    </div>

                    <div className="d-flex flex-wrap align-items-center column-gap-2 row-gap-1">
                        <span className={`badge rounded-pill status-badge status-${set.status}`}>{statusLabel(set)}</span>
                        <ModeCounts set={set} />
                        <span className="d-flex align-items-center gap-1" title="Plays"><FaRegPlayCircle />{formatCount(set.play_count)}</span>
                        <span className="d-flex align-items-center gap-1" title="Favourites"><FaHeart />{formatCount(set.favourite_count)}</span>
                        {date.date && (
                            <span className="d-flex align-items-center gap-1" title={date.label}>
                                <FaRegCalendar />{dayjs(date.date).format('D MMM YYYY')}
                            </span>
                        )}
                    </div>

                    <div className="d-flex flex-wrap gap-1 mt-auto pt-1 position-relative" style={{ zIndex: 2 }}>
                        {set.mirror?.downloaded && (
                            <a className="btn btn-sm btn-primary py-0 px-2 d-flex align-items-center gap-1" href={`/api/beatmapsets/${set.id}/download`}>
                                <FaDownload size={11} />
                                <span>{formatSize(set.mirror?.file_size)} MB</span>
                            </a>
                        )}
                        {set.mirror?.downloaded && set.video && (
                            <a className="btn btn-sm btn-primary py-0 px-2 d-flex align-items-center" href={`/api/beatmapsets/${set.id}/download?noVideo=1`} title="Download without video">
                                <FaVideoSlash size={12} />
                            </a>
                        )}
                        {set.mirror?.downloaded && user && (
                            <a className="btn btn-sm btn-primary py-0 px-2 d-flex align-items-center" href={`/api/media/${set.id}/audio`} title="Download the full song">
                                <FaMusic size={11} />
                            </a>
                        )}
                        {set.mirror?.downloaded && (
                            <button className="btn btn-sm btn-primary py-0 px-2 d-flex align-items-center" title="Add to download queue" onClick={() => queue.add(set)}>
                                {queueIcon(queue.isQueued(set), 11)}
                            </button>
                        )}
                        {!set.mirror?.downloaded && (
                            <span className="badge bg-danger d-flex align-items-center">Not downloaded by the mirror yet</span>
                        )}
                        <a className="btn btn-sm btn-primary py-0 px-2 d-flex align-items-center gap-1" href={`osu://s/${set.id}`}>
                            <FaDownload size={11} color="black" />
                            <span>osu!direct</span>
                        </a>
                    </div>
                </div>
            </div>

            {set.beatmaps?.length > 0 && (
                <Link className="card-diffs d-none position-absolute top-100 start-0 end-0 z-3 overflow-auto text-reset bg-body-tertiary border border-primary border-top-0 rounded-bottom-3 p-2 small" style={{ maxHeight: 300 }} to={`/beatmapsets/${set.id}`}>
                    {sortedBeatmaps(set).map(beatmap => (
                        <div key={beatmap.id} className="d-flex align-items-center gap-2 py-1">
                            {modeIcon(beatmap.mode)}
                            <span className="badge flex-shrink-0" style={starStyle(beatmap.difficulty_rating ?? 0, '50rem')}>
                                {(beatmap.difficulty_rating ?? 0).toFixed(2)}★
                            </span>
                            <span className="text-white text-truncate">{beatmap.version}</span>
                        </div>
                    ))}
                </Link>
            )}
        </div>
    );
}