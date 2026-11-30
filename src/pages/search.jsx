import React, { useState, useEffect, useRef, useCallback } from 'react';
import { FaThLarge, FaList } from 'react-icons/fa';
import BeatmapsetCard from '../components/BeatmapsetCard';
import BeatmapsetListRow from '../components/BeatmapsetListRow';
import SearchFilters from '../components/SearchFilters';
import { BOOL_FILTERS, emptyFilters } from '../components/beatmapsetHelpers';
import PreviewPlayer from '../components/PreviewPlayer';

const toHttps = url => url ? (url.startsWith('//') ? `https:${url}` : url) : null;

export default function BeatmapsetSearch() {
    const [query, setQuery]      = useState('');
    const [filters, setFilters]  = useState(emptyFilters());
    const [view, setView]        = useState('cards');
    const [results, setResults]  = useState([]);
    const [hasMore, setHasMore]  = useState(true);
    const [loading, setLoading]  = useState(false);
    const [error, setError]      = useState('');
    const [playingId, setPlayingId] = useState(null);
    const [volume, setVolume]    = useState(0.1);
    const audioRef = useRef(null);

    // Refs to always have latest query/filters inside the IntersectionObserver callback
    const queryRef   = useRef(query);
    const filtersRef = useRef(filters);
    const pageRef    = useRef(1);
    const loadingRef = useRef(false);
    const hasMoreRef = useRef(true);
    const sentinelRef = useRef(null);
    // Increment on every new search/reset to discard stale in-flight appends
    const genRef     = useRef(0);

    const buildParams = (pageNum, q, f) => {
        const p = { q, page: pageNum };
        if (f.status.length)  p.status = f.status.join(',');
        if (f.mode.length)    p.mode   = f.mode.join(',');
        if (f.sort)           p.sort   = f.sort;
        if (f.order)          p.order  = f.order;
        for (const b of BOOL_FILTERS) {
            const value = f.bools[b.key];
            if (value !== '') {
                p[b.key] = value;
            }
        }
        if (f.bools.downloaded === '') {
            p.downloaded = 'any';
        }
        return p;
    };

    const fetchPage = useCallback(async (pageNum, q, f, replace = false) => {
        if (loadingRef.current) return;
        const gen = genRef.current;
        loadingRef.current = true;
        setLoading(true);
        setError('');
        try {
            const params = buildParams(pageNum, q, f);
            const qs = new URLSearchParams(
                Object.entries(params).filter(([, v]) => v !== undefined && v !== '')
            ).toString();
            const res = await fetch(`/api/search?${qs}`);
            if (!res.ok) throw new Error(`Request failed: ${res.status}`);
            const data = await res.json();
            // Discard if a newer search was started while this was in-flight
            if (gen !== genRef.current) return;
            const beatmapsets = data.beatmapsets;
            setResults(prev => replace ? beatmapsets : [...prev, ...beatmapsets]);
            const more = beatmapsets.length >= 100;
            setHasMore(more);
            hasMoreRef.current = more;
            pageRef.current = pageNum;
        } catch {
            if (gen === genRef.current) setError('Failed to fetch results');
        }
        setLoading(false);
        loadingRef.current = false;
    }, []);

    // Initial load
    useEffect(() => { fetchPage(1, '', emptyFilters(), true); }, []);

    // IntersectionObserver for infinite scroll
    useEffect(() => {
        const observer = new IntersectionObserver(entries => {
            if (entries[0].isIntersecting && !loadingRef.current && hasMoreRef.current) {
                fetchPage(pageRef.current + 1, queryRef.current, filtersRef.current, false);
            }
        }, { rootMargin: '200px' });
        if (sentinelRef.current) observer.observe(sentinelRef.current);
        return () => observer.disconnect();
    }, [fetchPage]);

    const runSearch = (q, f) => {
        genRef.current    += 1;   // invalidate any in-flight appends
        queryRef.current   = q;
        filtersRef.current = f;
        pageRef.current    = 0;
        hasMoreRef.current = true;
        // a running fetch would block the new one
        loadingRef.current = false;
        setHasMore(true);
        setResults([]);
        fetchPage(1, q, f, true);
    };

    const handleSearch = (e) => {
        e.preventDefault();
        runSearch(query, filters);
    };

    const updateFilters = (changes) => {
        const f = { ...filters, ...changes };
        setFilters(f);
        runSearch(query, f);
    };

    let viewTitle = 'List view';
    let viewIcon = <FaList />;
    if (view === 'list') {
        viewTitle = 'Card view';
        viewIcon = <FaThLarge />;
    }

    const toggleView = () => {
        if (view === 'list') {
            setView('cards');
        } else {
            setView('list');
        }
    };

    // Keep refs in sync when state changes (for observer callback)
    useEffect(() => { queryRef.current   = query;   }, [query]);
    useEffect(() => { filtersRef.current = filters; }, [filters]);

    const togglePreview = (set) => {
        const url = toHttps(set.preview_url);
        if (!url) return;
        const el = audioRef.current;
        if (playingId === set.id) {
            el.pause();
            setPlayingId(null);
        } else {
            el.src = url;
            el.volume = volume;
            el.play().catch(() => {});
            setPlayingId(set.id);
        }
    };

    const handleVolume = (v) => {
        const val = parseFloat(v);
        setVolume(val);
        if (audioRef.current) audioRef.current.volume = val;
    };

    useEffect(() => {
        const el = audioRef.current;
        if (!el) return;
        el.volume = 0.1;
        const onEnd = () => setPlayingId(null);
        el.addEventListener('ended', onEnd);
        return () => el.removeEventListener('ended', onEnd);
    }, []);

    let playingSet = null;
    if (playingId) {
        playingSet = results.find(r => r.id === playingId);
    }

    return (
        <>
            <title>Search osu! Beatmaps | Nekoha</title>
            <meta name="description" content="Search and download osu! beatmapsets." />
            <link rel="canonical" href="https://mirror.nekoha.moe/search" />
            <audio ref={audioRef} />
            <div className="container mt-4">
                <div className="sticky-md-top bg-body pt-2 mb-3">
                    <form className="mb-2" onSubmit={handleSearch}>
                        <div className="input-group gap-1">
                            <input
                                type="text"
                                className="form-control rounded-0"
                                placeholder="Search by title, artist, creator, tags..."
                                value={query}
                                onChange={e => setQuery(e.target.value)}
                            />
                            <button className="btn btn-primary rounded-0" type="submit">Search</button>
                            <button type="button"
                                className="btn btn-primary rounded-0 d-flex align-items-center"
                                title={viewTitle}
                                onClick={toggleView}
                            >
                                {viewIcon}
                            </button>
                        </div>
                    </form>
                    <SearchFilters filters={filters} onChange={updateFilters} />
                </div>

                {error && <div className="alert bg-danger">{error}</div>}
                {view === 'cards' && (
                    <div className="row g-3 mb-3">
                        {results.map(set => (
                            <div className="col-12 col-lg-6" key={set.id}>
                                <BeatmapsetCard set={set} playing={playingId === set.id} onPreview={togglePreview} />
                            </div>
                        ))}
                    </div>
                )}

                {view === 'list' && (
                    <div className="d-flex flex-column gap-1 mb-3">
                        {results.map(set => (
                            <BeatmapsetListRow key={set.id} set={set} playing={playingId === set.id} onPreview={togglePreview} />
                        ))}
                    </div>
                )}

                {/* Infinite scroll sentinel */}
                <div ref={sentinelRef} style={{ height: 1 }} />

                {loading && (
                    <div className="search-loading-bar mb-4">
                        <div className="search-loading-bar-value" />
                    </div>
                )}
                {!loading && !hasMore && results.length > 0 && (
                    <p className="text-center text-primary small mb-4">No more results</p>
                )}
            </div>

            {playingId && (
                <PreviewPlayer
                    set={playingSet}
                    volume={volume}
                    onPause={() => togglePreview(playingSet)}
                    onVolume={handleVolume}
                />
            )}
        </>
    );
}