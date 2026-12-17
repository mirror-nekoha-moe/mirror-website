import { Link } from 'react-router-dom';

const FAQ = [
    {
        question: 'Is there a ratelimit?',
        answer: 'No. Please be nice and don\'t hammer the API with parallel requests, use the archives for bulk downloads.',
    },
    {
        question: 'Why does a beatmapset say "Not downloaded by the mirror yet"?',
        answer: 'New and updated maps get downloaded in the background, this usually takes a few minutes. DMCA or deleted maps have to be added manually.',
    },
    {
        question: 'Can I download a map without the video?',
        answer: 'Yes, use the no video button or add ?noVideo=1 to the download link.',
    },
    {
        question: 'How do I download a lot of maps at once?',
        answer: 'Add them to the download queue with the + button or Queue all on the search page, then download the queue as a zip. For everything ranked in a month or year use the archives.',
    },
    {
        question: 'Can I use the mirror for my project or private server?',
        answer: 'Yes. Beatmap and beatmapset responses match the osu! api v2, so most code works by changing the base url.',
    },
];

const SEARCH_KEYS = [
    { key: 'stars', example: 'stars>5.5', text: 'Star rating of any difficulty' },
    { key: 'ar cs od hp', example: 'ar>=9 cs<4', text: 'Difficulty settings' },
    { key: 'bpm', example: 'bpm>180', text: 'Beatmapset BPM' },
    { key: 'length drain', example: 'length<120', text: 'Total or drain length in seconds' },
    { key: 'circles sliders spinners combo', example: 'combo>1000', text: 'Object counts and max combo' },
    { key: 'status', example: 'status=ranked,loved', text: 'ranked, approved, loved, qualified, pending, wip, graveyard' },
    { key: 'mode', example: 'mode=mania', text: 'osu, taiko, fruits (or catch), mania' },
    { key: 'ranked submitted updated', example: 'ranked=2024-05', text: 'Dates as year, year-month or year-month-day' },
    { key: 'favourites plays passes rating diffs', example: 'favourites>1000', text: 'Counts and rating' },
    { key: 'size', example: 'size<20', text: 'File size in MB' },
    { key: 'genre language', example: 'language=japanese', text: 'Name or id, like anime, electronic, english, instrumental' },
    { key: 'title artist creator tags source diff', example: 'creator="some mapper"', text: 'Text fields, quotes for spaces' },
    { key: 'id map user track', example: 'user=2', text: 'Beatmapset, beatmap, mapper or featured artist track id' },
    { key: 'pack', example: 'pack=S1000', text: 'Beatmap pack tag' },
    { key: 'md5', example: 'md5=233f5509...', text: 'Checksum of the .osu file' },
];

const ENDPOINTS = [
    { path: '/d/{id}', text: 'Download a beatmapset (.osz), add ?noVideo=1 to skip the video' },
    { path: '/b/{id}', text: 'Download the beatmapset of a beatmap id' },
    { path: '/api/zip?ids=1,3,4', text: 'Download up to 100 beatmapsets as one zip' },
    { path: '/api/beatmapsets/{id}', text: 'Beatmapset metadata like osu! api v2' },
    { path: '/api/beatmapsets/{id}/download', text: 'Same as /d/{id}' },
    { path: '/api/beatmapsets/search?q=', text: 'Search with the syntax above, 100 results per page' },
    { path: '/api/beatmaps/{id}', text: 'Beatmap metadata like osu! api v2' },
    { path: '/api/beatmaps/lookup?checksum=', text: 'Beatmap metadata by .osu checksum' },
    { path: '/api/osu/{id}', text: '.osu file of a beatmap' },
    { path: '/api/osz/{id}/content', text: 'List of files inside the .osz' },
    { path: '/api/media/{id}/preview', text: '30 second audio preview' },
    { path: '/api/archive', text: 'List of monthly archives' },
    { path: '/api/archive/yearly', text: 'List of yearly archives' },
    { path: '/api/archive/{year}/{mode}/torrent', text: 'Torrent file of a yearly archive' },
    { path: 'wss://mirror.nekoha.moe/api/event', text: 'Live osu! events (WebSocket)' },
    { path: 'wss://mirror.nekoha.moe/api/event/beatmapset', text: 'Live beatmapset updates (WebSocket)' },
    { path: 'wss://mirror.nekoha.moe/api/scores?mode=', text: 'Live passed scores, mode is optional (WebSocket)' },
];

function Info() {
    return (
        <>
            <title>Info and FAQ | Nekoha</title>
            <meta name="description" content="How the Nekoha osu! beatmap mirror works, search syntax and API endpoints." />
            <link rel="canonical" href="https://mirror.nekoha.moe/info" />
            <div className="container pt-4 pb-3">
                <h1 className="h2">Info</h1>
                <div>How the mirror works, search syntax and API endpoints.</div>
            </div>
            <div className="container">
                <div className="card card-body mb-3">
                    <p className="h5 card-title">FAQ</p>
                    <div className="d-flex flex-column gap-3">
                        {FAQ.map(item => (
                            <div key={item.question}>
                                <div className="fw-bold text-primary">{item.question}</div>
                                <div>{item.answer}</div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="card card-body mb-3">
                    <p className="h5 card-title">Search Syntax</p>
                    <p>
                        Type filters into the <Link to="/search">search bar</Link> next to normal words.
                        They work with <span className="text-primary">= != &gt; &gt;= &lt; &lt;=</span> and <span className="text-primary">:</span> works like =.
                        Example: <span className="text-primary">camellia stars&gt;6 status=ranked length&lt;180</span>
                    </p>
                    <div className="d-flex flex-column">
                        {SEARCH_KEYS.map(item => (
                            <div key={item.key} className="row gx-3 py-1">
                                <div className="col-12 col-md-3 fw-bold text-primary">{item.key}</div>
                                <div className="col-12 col-md-3 font-monospace">{item.example}</div>
                                <div className="col-12 col-md-6">{item.text}</div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="card card-body">
                    <p className="h5 card-title">API</p>
                    <p>
                        Full docs with every field are on <a href="https://github.com/mirror-nekoha-moe/mirror-server#readme" target="_blank">GitHub</a>.
                    </p>
                    <div className="d-flex flex-column">
                        {ENDPOINTS.map(item => (
                            <div key={item.path} className="row gx-3 py-1">
                                <div className="col-12 col-md-5 font-monospace text-primary text-break">{item.path}</div>
                                <div className="col-12 col-md-7">{item.text}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </>
    );
}

export default Info