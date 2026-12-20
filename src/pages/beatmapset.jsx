import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FaDownload, FaPlay, FaPause, FaHeart, FaRegPlayCircle } from 'react-icons/fa';
import { usePreview } from '../components/previewContext';
import ModeCounts from '../components/ModeCounts';
import { useQueue } from '../components/queueContext';
import { useUser } from '../components/userContext';
import { STATUS_LABELS, statusLabel, formatCount, starStyle, modeIcon, sortedBeatmaps, isLazerOnly, queueIcon } from '../components/beatmapsetHelpers';

function formatNumber(value, digits) {
    if (value === null || value === undefined) {
        return '?';
    }
    return value.toFixed(digits);
}

function StatBar({ label, value, max = 10 }) {
    let pct = (value / max) * 100;
    if (pct > 100) {
        pct = 100;
    }

    return (
        <div className="d-flex align-items-center gap-2 mb-1 small">
            <div className="text-primary flex-shrink-0" style={{ width: 24 }}>{label}</div>
            <div className="progress flex-grow-1 bg-white bg-opacity-10" style={{ height: 8 }}>
                <div className="progress-bar bg-primary" style={{ width: `${pct}%` }} />
            </div>
            <div className="text-end flex-shrink-0" style={{ width: 32 }}>{formatNumber(value, 1)}</div>
        </div>
    );
}

function toMb(bytes) {
    return (bytes / (1024 ** 2)).toFixed(2);
}

function yesNo(value) {
    if (value) {
        return 'Yes';
    }
    return 'No';
}

function fmtTime(seconds) {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
}

function fmtDate(str) {
    if (!str) {
        return 'N/A';
    }
    const d = new Date(str);
    return `${d.getDate()} ${d.toLocaleString('en-US', { month: 'short' })} ${d.getFullYear()}`;
}

function userTags(set, beatmap) {
    const tags = [];
    for (const vote of beatmap?.top_tag_ids ?? []) {
        const tag = set.related_tags?.find(t => t.id === vote.tag_id);
        if (tag) {
            tags.push({ ...tag, count: vote.count });
        }
    }
    return tags;
}

// spoilerboxes in the osu! description html need js to open
function toggleSpoiler(e) {
    const link = e.target.closest('.js-spoilerbox__link');
    if (!link) {
        return;
    }
    e.preventDefault();
    link.closest('.js-spoilerbox').classList.toggle('bbcode-spoilerbox--open');
}

export default function BeatmapSet() {
    const { id } = useParams();
    const { hash } = useLocation();
    const navigate = useNavigate();
    const [data, setData] = useState(null);
    const [selectedDiff, setSelectedDiff] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const preview = usePreview();
    const queue = useQueue();
    const { user } = useUser();

    // react sucks
    const description = data?.description?.description;
    const descriptionHtml = useMemo(() => ({ __html: description }), [description]);

    useEffect(() => {
        const fetchBeatmapset = async () => {
            setLoading(true);
            setError('');
            try {
                const beatmapsetId = Number(id);
                if (!Number.isInteger(beatmapsetId) || beatmapsetId <= 0) {
                    setError('Invalid beatmapset ID');
                    return;
                }
                const res = await axios.get(`/api/beatmapsets/${beatmapsetId}`);
                res.data.beatmaps.sort((a, b) => b.difficulty_rating - a.difficulty_rating);
                setData(res.data);
                const hashId = Number(hash.split('/')[1]);
                let diff = res.data.beatmaps.find(beatmap => beatmap.id === hashId);
                if (!diff) {
                    diff = res.data.beatmaps[0];
                }
                setSelectedDiff(diff);
            } catch {
                setError('Failed to load beatmapset');
            } finally {
                setLoading(false);
            }
        };
        fetchBeatmapset();
    }, [id]);

    const selectDiff = (diff) => {
        setSelectedDiff(diff);
        navigate({ hash: `${diff.mode}/${diff.id}` }, { replace: true });
    };

    if (loading) {
        return (
            <div className="search-loading-bar mt-0 rounded-0">
                <div className="search-loading-bar-value" />
            </div>
        );
    }
    if (error) {
        return <div className="mt-5 alert bg-danger">{error}</div>;
    }
    if (!data) {
        return null;
    }

    let previewIcon = <FaPlay size={11} />;
    let previewText = 'Preview';
    if (preview.isPlaying(data)) {
        previewIcon = <FaPause size={11} />;
        previewText = 'Pause';
    }

    const coverUrl = `https://assets.ppy.sh/beatmaps/${data.id}/covers/cover@2x.jpg`;
    const headerBackground = `linear-gradient(rgba(0,0,0,0.55), rgba(0,0,0,0.82)), url('${coverUrl}')`;
    const fileSizeMb = toMb(data.mirror?.file_size);
    const diffTags = userTags(data, selectedDiff);

    return (
        <>
            <title>{`${data.artist} - ${data.title} | Nekoha`}</title>
            <meta name="robots" content="noindex, nofollow" />
            <meta name="description" content={`Download ${data.artist} - ${data.title} mapped by ${data.creator}`} />
            <link rel="canonical" href={`https://mirror.nekoha.moe/beatmapsets/${data.id}`} />

            <div className="beatmapset-card-bg py-5" style={{ backgroundImage: headerBackground }}>
                <div className="container">
                    <div className="d-flex gap-4 align-items-end flex-wrap">
                        <img
                            src={`https://assets.ppy.sh/beatmaps/${data.id}/covers/list.jpg`}
                            alt={`${data.title} cover`}
                            width={100}
                            height={100}
                            className="rounded-2 flex-shrink-0 object-fit-cover"
                        />
                        <div className="flex-grow-1 overflow-hidden">
                            <div className="d-flex flex-wrap gap-1 mb-2">
                                <span className={`badge rounded-pill status-badge status-${data.status}`}>{statusLabel(data)}</span>
                                {data.nsfw && (
                                    <span className="badge rounded-pill bg-danger">NSFW</span>
                                )}
                                {data.storyboard && (
                                    <span className="badge rounded-pill bg-warning text-black">Storyboard</span>
                                )}
                                {isLazerOnly(data) && (
                                    <span className="badge rounded-pill bg-pink text-black">Lazer Only</span>
                                )}
                            </div>
                            <h1 className="h2 map-title mb-0 fw-bold lh-sm">{data.title}</h1>
                            <div className="text-primary small mb-1">{data.artist}</div>
                            <div className="small">
                                mapped by{' '}
                                <a className="fw-bold text-white" href={`https://osu.ppy.sh/users/${data.user_id}`} target="_blank">
                                    {data.creator}
                                </a>
                            </div>
                            <div className="d-flex flex-wrap align-items-center gap-3 mt-2 small">
                                <ModeCounts set={data} />
                                <span className="d-flex align-items-center gap-1" title="Plays"><FaRegPlayCircle />{formatCount(data.play_count)}</span>
                                <span className="d-flex align-items-center gap-1" title="Favourites"><FaHeart />{formatCount(data.favourite_count)}</span>
                            </div>
                        </div>
                    </div>
                    <div className="d-flex flex-wrap align-items-center gap-2 mt-3">
                        {data.mirror?.downloaded && (
                            <button className="btn btn-sm btn-primary d-flex align-items-center gap-2" onClick={() => preview.toggle(data, [data])}>
                                {previewIcon}
                                <span>{previewText}</span>
                            </button>
                        )}
                        {data.mirror?.downloaded && (
                            <a className="btn btn-sm btn-primary d-flex align-items-center gap-2" href={`/api/beatmapsets/${data.id}/download`}>
                                <FaDownload /> Download {fileSizeMb} MB
                            </a>
                        )}
                        {data.mirror?.downloaded && data.video && (
                            <a className="btn btn-sm btn-primary d-flex align-items-center gap-2" href={`/api/beatmapsets/${data.id}/download?noVideo=1`} title="Download without video">
                                <FaDownload /> No Video
                            </a>
                        )}
                        {data.mirror?.downloaded && user && (
                            <a className="btn btn-sm btn-primary d-flex align-items-center gap-2" href={`/api/media/${data.id}/audio`} title="Download the full song">
                                <FaDownload /> Song
                            </a>
                        )}
                        {data.mirror?.downloaded && (
                            <button className="btn btn-sm btn-primary d-flex align-items-center gap-2" onClick={() => queue.add(data)}>
                                {queueIcon(queue.isQueued(data), 11)} Queue
                            </button>
                        )}
                        {!data.mirror?.downloaded && (
                            <span className="btn btn-sm btn-danger pe-none">Not downloaded by the mirror yet</span>
                        )}
                        <a className="btn btn-sm btn-primary d-flex align-items-center gap-2" href={`osu://s/${data.id}`}>
                            <FaDownload className="text-black" /> osu!direct
                        </a>
                        <a className="btn btn-sm bg-pink" href={`https://osu.ppy.sh/beatmapsets/${data.id}`} target="_blank">
                            View on osu!
                        </a>
                    </div>
                </div>
            </div>

            <div className="container mt-4 mb-5">
                <div className="row g-3">
                    <div className="col-12 col-lg-7">
                        <div className="card card-body mb-3">
                            <p className="h5 card-title">Difficulties</p>
                            <div className="d-flex flex-column gap-1">
                                {sortedBeatmaps(data).map(diff => {
                                    let buttonClass = 'btn btn-sm diff-option bg-body-secondary text-white d-flex align-items-center gap-2 text-start';
                                    if (selectedDiff?.id === diff.id) {
                                        buttonClass = 'btn btn-sm btn-primary d-flex align-items-center gap-2 text-start';
                                    }
                                    return (
                                        <button key={diff.id} onClick={() => selectDiff(diff)} className={buttonClass}>
                                            {modeIcon(diff.mode)}
                                            <span className="badge flex-shrink-0" style={starStyle(diff.difficulty_rating ?? 0, '50rem')}>
                                                {formatNumber(diff.difficulty_rating, 2)}★
                                            </span>
                                            <span className="text-truncate">{diff.version}</span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                        <div className="card card-body">
                            <p className="h5 card-title">Description</p>
                            {description ? (
                                <div
                                    className="bbcode-content overflow-auto"
                                    style={{ maxHeight: 320 }}
                                    onClick={toggleSpoiler}
                                    dangerouslySetInnerHTML={descriptionHtml}
                                />
                            ) : (
                                <p className="small mb-0">No description provided.</p>
                            )}
                        </div>
                    </div>

                    <div className="col-12 col-lg-5">
                        {selectedDiff && (
                            <div className="card card-body mb-3">
                                <div className="d-flex align-items-start justify-content-between gap-2 mb-3">
                                    <div>
                                        <p className="h5 card-title text-break">{selectedDiff.version}</p>
                                        <div className="d-flex align-items-center gap-2 small">
                                            {modeIcon(selectedDiff.mode)}
                                            <span className="badge" style={starStyle(selectedDiff.difficulty_rating ?? 0, '50rem')}>
                                                {formatNumber(selectedDiff.difficulty_rating, 2)}★
                                            </span>
                                            <span className="text-primary">ID {selectedDiff.id}</span>
                                        </div>
                                    </div>
                                    {data.mirror?.downloaded && (
                                        <a className="btn btn-sm btn-primary flex-shrink-0 d-flex align-items-center gap-1"
                                            href={`/api/osu/${selectedDiff.id}`}
                                            download={`${data.artist} - ${data.title} (${data.creator}) [${selectedDiff.version}].osu`}
                                        >
                                            <FaDownload size={11} />
                                            <span>.osu</span>
                                        </a>
                                    )}
                                </div>

                                <div className="small mb-3">
                                    <div className="text-primary mb-1">User Tags</div>
                                    {diffTags.length === 0 && (
                                        <div>No tags yet</div>
                                    )}
                                    {diffTags.map(tag => (
                                        <span key={tag.id} className="badge me-1 mb-1 text-bg-primary" title={tag.description}>{tag.name} {tag.count}</span>
                                    ))}
                                </div>

                                <StatBar label="CS" value={selectedDiff.cs} />
                                <StatBar label="AR" value={selectedDiff.ar} />
                                <StatBar label="OD" value={selectedDiff.accuracy} />
                                <StatBar label="HP" value={selectedDiff.drain} />
                                <StatBar label="SR" value={selectedDiff.difficulty_rating} />

                                <div className="mt-3 d-flex flex-column gap-1 small">
                                    <div className="d-flex justify-content-between gap-3">
                                        <span className="text-primary">Length</span>
                                        <span>{fmtTime(selectedDiff.total_length)}</span>
                                    </div>
                                    <div className="d-flex justify-content-between gap-3">
                                        <span className="text-primary">Drain</span>
                                        <span>{fmtTime(selectedDiff.hit_length)}</span>
                                    </div>
                                    <div className="d-flex justify-content-between gap-3">
                                        <span className="text-primary">BPM</span>
                                        <span>{selectedDiff.bpm}</span>
                                    </div>
                                    <div className="d-flex justify-content-between gap-3">
                                        <span className="text-primary">Max Combo</span>
                                        <span>{selectedDiff.max_combo}x</span>
                                    </div>
                                    <div className="d-flex justify-content-between gap-3">
                                        <span className="text-primary">Circles</span>
                                        <span>{selectedDiff.count_circles}</span>
                                    </div>
                                    <div className="d-flex justify-content-between gap-3">
                                        <span className="text-primary">Sliders</span>
                                        <span>{selectedDiff.count_sliders}</span>
                                    </div>
                                    <div className="d-flex justify-content-between gap-3">
                                        <span className="text-primary">Spinners</span>
                                        <span>{selectedDiff.count_spinners}</span>
                                    </div>
                                    <div className="d-flex justify-content-between gap-3">
                                        <span className="text-primary">Play Count</span>
                                        <span>{selectedDiff.playcount?.toLocaleString()}</span>
                                    </div>
                                    <div className="d-flex justify-content-between gap-3">
                                        <span className="text-primary">Pass Count</span>
                                        <span>{selectedDiff.passcount?.toLocaleString()}</span>
                                    </div>
                                    <div className="d-flex justify-content-between gap-3">
                                        <span className="text-primary">Status</span>
                                        <span>{STATUS_LABELS[selectedDiff.status] ?? selectedDiff.status}</span>
                                    </div>
                                    <div className="d-flex justify-content-between gap-3">
                                        <span className="text-primary">Last Updated</span>
                                        <span>{fmtDate(selectedDiff.last_updated)}</span>
                                    </div>
                                    {selectedDiff.deleted_at && (
                                        <div className="d-flex justify-content-between gap-3">
                                            <span className="text-primary">Deleted</span>
                                            <span className="text-danger">{fmtDate(selectedDiff.deleted_at)}</span>
                                        </div>
                                    )}
                                    <div className="d-flex justify-content-between gap-3">
                                        <span className="text-primary">Scoreable</span>
                                        <span>{yesNo(selectedDiff.is_scoreable)}</span>
                                    </div>
                                    {selectedDiff.convert && (
                                        <div className="d-flex justify-content-between gap-3">
                                            <span className="text-primary">Convert</span>
                                            <span>Yes</span>
                                        </div>
                                    )}
                                    <div className="mt-1">
                                        <div className="text-primary mb-1">MD5</div>
                                        <div className="font-monospace text-break">{selectedDiff.checksum}</div>
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className="card card-body">
                            <p className="h5 card-title">Info</p>
                            <div className="d-flex flex-column gap-1 small">
                                <div className="d-flex justify-content-between gap-3">
                                    <span className="text-primary">Beatmapset ID</span>
                                    <span>{data.id}</span>
                                </div>
                                <div className="d-flex justify-content-between gap-3">
                                    <span className="text-primary">Submitted</span>
                                    <span>{fmtDate(data.submitted_date)}</span>
                                </div>
                                <div className="d-flex justify-content-between gap-3">
                                    <span className="text-primary">Last Updated</span>
                                    <span>{fmtDate(data.last_updated)}</span>
                                </div>
                                {data.ranked_date && (
                                    <div className="d-flex justify-content-between gap-3">
                                        <span className="text-primary">Ranked</span>
                                        <span>{fmtDate(data.ranked_date)}</span>
                                    </div>
                                )}
                                {data.deleted_at && (
                                    <div className="d-flex justify-content-between gap-3">
                                        <span className="text-primary">Deleted</span>
                                        <span className="text-danger">{fmtDate(data.deleted_at)}</span>
                                    </div>
                                )}
                                <div className="d-flex justify-content-between gap-3">
                                    <span className="text-primary">Favourites</span>
                                    <span>{data.favourite_count?.toLocaleString() ?? '-'}</span>
                                </div>
                                <div className="d-flex justify-content-between gap-3">
                                    <span className="text-primary">Play Count</span>
                                    <span>{data.play_count?.toLocaleString() ?? '-'}</span>
                                </div>
                                <div className="d-flex justify-content-between gap-3">
                                    <span className="text-primary">Difficulties</span>
                                    <span>{data.mirror?.beatmap_count}</span>
                                </div>
                                <div className="d-flex justify-content-between gap-3">
                                    <span className="text-primary">File Size</span>
                                    <span>{fileSizeMb} MB</span>
                                </div>
                                {data.bpm && (
                                    <div className="d-flex justify-content-between gap-3">
                                        <span className="text-primary">BPM</span>
                                        <span>{data.bpm}</span>
                                    </div>
                                )}
                                <div className="d-flex justify-content-between gap-3">
                                    <span className="text-primary">Genre</span>
                                    <span>{data.genre?.name ?? '-'}</span>
                                </div>
                                <div className="d-flex justify-content-between gap-3">
                                    <span className="text-primary">Language</span>
                                    <span>{data.language?.name ?? '-'}</span>
                                </div>
                                <div className="d-flex justify-content-between gap-3">
                                    <span className="text-primary">Has Video</span>
                                    <span>{yesNo(data.video)}</span>
                                </div>
                                <div className="d-flex justify-content-between gap-3">
                                    <span className="text-primary">Storyboard</span>
                                    <span>{yesNo(data.storyboard)}</span>
                                </div>
                                {data.nsfw && (
                                    <div className="d-flex justify-content-between gap-3">
                                        <span className="text-primary">NSFW</span>
                                        <span className="text-danger">Yes</span>
                                    </div>
                                )}
                                {data.source && (
                                    <div className="d-flex justify-content-between gap-3">
                                        <span className="text-primary flex-shrink-0">Source</span>
                                        <span className="text-end">{data.source}</span>
                                    </div>
                                )}
                            </div>
                            {data.tags && (
                                <div className="small mt-2">
                                    <div className="text-primary mb-1">Tags</div>
                                    {data.tags.split(' ').filter(Boolean).map((tag, i) => (
                                        <span key={i} className="badge me-1 mb-1 text-bg-primary">{tag}</span>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}