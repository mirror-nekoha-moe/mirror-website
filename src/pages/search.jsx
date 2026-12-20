import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { FaThLarge, FaList } from 'react-icons/fa';
import BeatmapsetCard from '../components/BeatmapsetCard';
import BeatmapsetListRow from '../components/BeatmapsetListRow';
import SearchFilters from '../components/SearchFilters';
import { BOOL_FILTERS, MODES, STATUS_LABELS, emptyFilters } from '../components/beatmapsetHelpers';
import { usePreview } from '../components/previewContext';
import { useQueue } from '../components/queueContext';

function filtersFromUrl(params) {
    const filters = emptyFilters();

    const mode = MODES[Number(params.get('m'))];
    if (params.has('m') && mode) {
        filters.mode = [mode.key];
    }

    const status = params.get('s');
    if (status === 'ranked') {
        filters.status = ['ranked', 'approved'];
    } else if (status === 'any') {
        filters.status = [];
    } else if (STATUS_LABELS[status]) {
        filters.status = [status];
    }

    const sort = params.get('sort');
    if (sort) {
        const [field, order] = sort.split('_');
        filters.sort = field;
        if (order) {
            filters.order = order;
        }
    }

    const extras = (params.get('e') ?? '').split('.');
    if (extras.includes('video')) {
        filters.bools.video = 'true';
    }
    if (extras.includes('storyboard')) {
        filters.bools.storyboard = 'true';
    }
    const general = (params.get('c') ?? '').split('.');
    if (general.includes('spotlights')) {
        filters.bools.spotlight = 'true';
    }
    if (general.includes('featured_artists')) {
        filters.bools.featured = 'true';
    }
    if (params.get('nsfw') === 'false') {
        filters.bools.nsfw = 'false';
    }
    return filters;
}

function queryFromUrl(params) {
    let query = params.get('q') ?? '';
    if (params.get('g')) {
        query += ` genre=${params.get('g')}`;
    }
    if (params.get('l')) {
        query += ` language=${params.get('l')}`;
    }
    return query.trim();
}

export default function BeatmapsetSearch() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    const saved = useLocation().state;
    const initialQuery = saved?.query ?? queryFromUrl(searchParams);
    const initialFilters = saved?.filters ?? filtersFromUrl(searchParams);
    const [query, setQuery]      = useState(initialQuery);
    const [filters, setFilters]  = useState(initialFilters);
    const [view, setView]        = useState(saved?.view ?? 'cards');
    const [results, setResults]  = useState([]);
    const [hasMore, setHasMore]  = useState(true);
    const [loading, setLoading]  = useState(false);
    const [error, setError]      = useState('');
    const preview = usePreview();
    const queue = useQueue();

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
            const res = await fetch(`/api/beatmapsets/search?${qs}`);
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
    useEffect(() => { fetchPage(1, initialQuery, initialFilters, true); }, []);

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

    const saveSearch = (query, filters, view) => {
        navigate('/beatmapsets', { replace: true, state: { query, filters, view } });
    };

    const runSearch = (q, f) => {
        saveSearch(q, f, view);
        genRef.current    += 1;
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
        let newView = 'list';
        if (view === 'list') {
            newView = 'cards';
        }
        setView(newView);
        saveSearch(query, filters, newView);
    };

    // Keep refs in sync when state changes (for observer callback)
    useEffect(() => { queryRef.current = query; }, [query]);
    useEffect(() => { filtersRef.current = filters; }, [filters]);

    return (
        <>
            <title>Search osu! Beatmaps | Nekoha</title>
            <meta name="robots" content="noindex, nofollow" />
            <meta name="description" content="Search and download osu! beatmapsets." />
            <link rel="canonical" href="https://mirror.nekoha.moe/beatmapsets" />
            <div className="container pt-4 pb-3">
                <h1 className="h2">Beatmaps</h1>
                <div>
                    Filters like <span className="text-primary">stars&gt;5 ar&gt;9 length&lt;120</span> work in the search bar, see the <Link to="/info">search syntax</Link>.
                </div>
            </div>
            <div className="container">
                <div className="sticky-md-top sticky-filters bg-body pt-2 mb-3">
                    <div className="card p-2 p-sm-3">
                        <form className="mb-3" onSubmit={handleSearch}>
                            <div className="input-group">
                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Search by title, artist, creator, tags or stars>5 ar>9..."
                                    value={query}
                                    onChange={e => setQuery(e.target.value)}
                                />
                                <button className="btn btn-primary" type="submit">Search</button>
                                <button type="button"
                                    className="btn btn-primary d-flex align-items-center"
                                    title={viewTitle}
                                    onClick={toggleView}
                                >
                                    {viewIcon}
                                </button>
                                <button type="button" className="btn btn-primary" title="Add all loaded results to the download queue" onClick={() => queue.addAll(results)}>
                                    Queue all
                                </button>
                            </div>
                        </form>
                        <SearchFilters filters={filters} onChange={updateFilters} />
                    </div>
                </div>

                {error && <div className="alert bg-danger">{error}</div>}
                {view === 'cards' && (
                    <div className="row g-3 mb-3">
                        {results.map(set => (
                            <div className="col-12 col-lg-6" key={set.id}>
                                <BeatmapsetCard set={set} playing={preview.isPlaying(set)} onPreview={set => preview.toggle(set, results)} />
                            </div>
                        ))}
                    </div>
                )}

                {view === 'list' && (
                    <div className="d-flex flex-column gap-2 mb-3">
                        {results.map(set => (
                            <BeatmapsetListRow key={set.id} set={set} playing={preview.isPlaying(set)} onPreview={set => preview.toggle(set, results)} />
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
        </>
    );
}