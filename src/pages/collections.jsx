import { useState, useEffect } from 'react'
import { FaDownload } from 'react-icons/fa';

function Collections() {
    const [collections, setCollections] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetch('/api/collection')
            .then(response => {
                if (!response.ok)
                    throw new Error('Failed to fetch collections');
                return response.json();
            })
            .then(data => setCollections(data))
            .catch(err => setError(err.message));
    }, []);

    return (
        <>
            <title>osu! Collections | Nekoha</title>
            <meta name="description" content="Download every ranked, approved and loved osu! beatmap as yearly collections, as .osdb for Collection Manager or collection.db for osu! stable." />
            <link rel="canonical" href="https://mirror.nekoha.moe/archives/collections" />
            <div class="container pt-4 pb-3">
                <h1 class="h2">Collections</h1>
                <div>Ranked, approved and loved Beatmaps by year they got ranked, as .osdb or osu! stable collection.db.</div>
            </div>
            <div class="container">
                {!collections && !error && (
                    <div class="search-loading-bar">
                        <div class="search-loading-bar-value" />
                    </div>
                )}

                {error && (
                    <div class="alert bg-danger" role="alert">
                        {error}
                    </div>
                )}

                {collections && collections.length === 0 && (
                    <p>No collections yet</p>
                )}

                {collections && collections.length > 0 && (
                    <div>
                        <div class="d-flex mb-3">
                            <a class="btn btn-primary d-flex align-items-center gap-2" href="/api/collection/all">
                                <span>All years collection.db</span>
                                <FaDownload />
                            </a>
                        </div>
                        <div class="d-xl-table w-100">
                            <div class="card d-none d-xl-table-row fw-bold">
                                <div class="d-xl-table-cell p-2">Year</div>
                                <div class="d-xl-table-cell p-2">.osdb</div>
                                <div class="d-xl-table-cell p-2">collection.db</div>
                            </div>
                            {collections.map((collection) => (
                                <div class="card card-body flex-row flex-wrap p-2 mb-2 d-xl-table-row" key={collection.year}>
                                    <div class="col-12 col-xl-4 p-1 p-xl-2 d-xl-table-cell align-middle">
                                        <span class="fw-bold">{collection.year}</span> ({collection.beatmap_count} Beatmaps)
                                    </div>
                                    <div class="col-6 col-xl-4 p-1 p-xl-2 d-xl-table-cell">
                                        <a class="btn btn-sm btn-primary d-flex w-100 justify-content-center align-items-center gap-2" href={collection.osdb_url}>
                                            <span>.osdb</span>
                                            <FaDownload />
                                        </a>
                                    </div>
                                    <div class="col-6 col-xl-4 p-1 p-xl-2 d-xl-table-cell">
                                        <a class="btn btn-sm btn-primary d-flex w-100 justify-content-center align-items-center gap-2" href={collection.db_url}>
                                            <span>collection.db</span>
                                            <FaDownload />
                                        </a>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}

export default Collections