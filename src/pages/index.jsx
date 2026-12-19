import nekohaImage from '../img/nekoha.webp';

import { useState, useEffect } from 'react'
import { FaDiscord, FaGithub } from 'react-icons/fa';
import { Link, useNavigate } from 'react-router-dom';
import BeatmapsetCard from '../components/BeatmapsetCard';
import CoverWall from '../components/CoverWall';
import StatusTable from '../components/StatusTable';
import { formatBytes, formatCount } from '../components/beatmapsetHelpers';
import { usePreview } from '../components/previewContext';

const LATEST_COUNT = 6;
const WALL_COUNT = 80;

function Index() {
    const navigate = useNavigate();
    const preview = usePreview();
    const [query, setQuery] = useState('');
    const [stats, setStats] = useState(null);
    const [error, setError] = useState(null);
    const [latest, setLatest] = useState([]);
    const [mostPlayed, setMostPlayed] = useState([]);
    const [dataServed, setDataServed] = useState(null);
    const [requestsPerSecond, setRequestsPerSecond] = useState(null);

    useEffect(() => {
        fetch('/api/stats')
            .then(response => {
                if (!response.ok)
                    throw new Error('Failed to fetch stats');
                return response.json();
            })
            .then(data => setStats(data))
            .catch(err => setError(err.message));

        fetch('/api/beatmapsets/search?status=ranked&sort=ranked&order=desc')
            .then(r => r.json())
            .then(data => setLatest(data.beatmapsets))
            .catch(() => {});

        fetch('/api/beatmapsets/search?sort=plays&order=desc')
            .then(r => r.json())
            .then(data => setMostPlayed(data.beatmapsets))
            .catch(() => {});

        fetch('/api/data-served')
            .then(r => r.json())
            .then(data => setDataServed(data))
            .catch(() => {});

        fetch('/api/api-requests-per-second')
            .then(r => r.json())
            .then(data => setRequestsPerSecond(data.requests_per_second))
            .catch(() => {});
    }, []);

    const handleSearch = (e) => {
        e.preventDefault();
        navigate(`/search?q=${encodeURIComponent(query)}`);
    };

    const coverIds = [];
    for (const set of mostPlayed.slice(0, WALL_COUNT)) {
        if (!set.nsfw) {
            coverIds.push(set.id);
        }
    }

    const numbers = [];
    if (stats) {
        numbers.push(['Beatmapsets', formatCount(Number(stats.beatmapset_count))]);
        numbers.push(['Beatmaps', formatCount(Number(stats.beatmap_count))]);
        numbers.push(['Missing', formatCount(Number(stats.missing_beatmapsets))]);
        numbers.push(['Latest Set ID', stats.last_beatmapset_id]);
        numbers.push(['Stored', formatBytes(Number(stats.total_size))]);
    }
    if (dataServed) {
        numbers.push(['Served all time', formatBytes(dataServed.total_bytes)]);
    }
    if (requestsPerSecond !== null) {
        numbers.push(['Requests (10 min)', `${requestsPerSecond.toFixed(2)} /s`]);
    }

    return (
        <>
            <title>osu! Beatmap Mirror | Nekoha</title>
            <meta name="description" content="Download osu! beatmaps through a fast mirror. Browse ranked, loved, pending and graveyard maps with no ratelimit." />
            <link rel="canonical" href="https://mirror.nekoha.moe/" />

            <div class="position-relative">
                <CoverWall ids={coverIds} />
                <div class="container position-relative py-5">
                    <div class="row justify-content-center align-items-center g-4 py-lg-5 hero-content">
                        <div class="col-5 col-md-3 col-lg-2">
                            <img src={nekohaImage} class="img-fluid" alt="nekoha" />
                        </div>
                        <div class="col-12 col-md-9 col-lg-7 text-center text-md-start">
                            <h1 class="display-4 fw-bold mb-2">osu! Beatmap Mirror</h1>
                            <p class="fs-5">
                                Nekoha is an osu! beatmap mirror that stores all osu! Beatmaps, though not all yet, but it's growing.
                                Download Beatmaps or fetch their data with <span class="text-primary">no ratelimit</span>.
                            </p>
                            <form class="input-group input-group-lg mb-3" onSubmit={handleSearch}>
                                <input
                                    type="text"
                                    class="form-control"
                                    placeholder="Search by title, artist, creator or stars>5 ar>9..."
                                    value={query}
                                    onChange={e => setQuery(e.target.value)}
                                />
                                <button class="btn btn-primary" type="submit">Search</button>
                            </form>
                            <div class="d-flex flex-wrap justify-content-center justify-content-md-start gap-2">
                                <Link class="btn btn-primary" to="/search">Browse Beatmaps</Link>
                                <a class="btn btn-info text-white d-flex align-items-center gap-2" href="https://discord.gg/QNCmZBqwBQ" target="_blank" rel="noopener noreferrer">
                                    <FaDiscord />
                                    <span>Join Discord</span>
                                </a>
                                <a class="btn btn-success d-flex align-items-center gap-2" href="https://github.com/mirror-nekoha-moe/mirror-server/blob/master/README.MD" target="_blank" rel="noopener noreferrer">
                                    <FaGithub />
                                    <span>API Documentation</span>
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="container">
                <div className="card card-body mb-3">
                    <div className="row g-3">
                        {numbers.map(([label, value]) => (
                            <div key={label} className="col-6 col-md-3 col-xl">
                                <div className="text-primary">{label}</div>
                                <div className="fw-bold">{value}</div>
                            </div>
                        ))}
                    </div>
                </div>

                {latest.length > 0 && (
                    <div className="card card-body mb-3">
                        <p className="h5 card-title">Latest ranked</p>
                        <div className="row g-3">
                            {latest.slice(0, LATEST_COUNT).map(set => (
                                <div key={set.id} className="col-12 col-lg-6">
                                    <BeatmapsetCard set={set} playing={preview.isPlaying(set)} onPreview={set => preview.toggle(set, latest)} />
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {error && (
                    <div className="alert bg-danger" role="alert">{error}</div>
                )}

                {stats && (
                    <StatusTable stats={stats} />
                )}
            </div>
        </>
    )
}
export default Index
