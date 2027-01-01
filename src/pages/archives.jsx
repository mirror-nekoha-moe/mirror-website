import { Link } from 'react-router-dom';

function Archives() {
    return (
        <>
            <title>osu! Beatmap Archives | Nekoha</title>
            <meta name="description" content="Download every ranked, approved and loved osu! beatmap as monthly or yearly zip archives, one for each mode: standard, taiko, catch and mania." />
            <link rel="canonical" href="https://mirror.nekoha.moe/archives" />
            <div class="container pt-4 pb-3">
                <h1 class="h2">Archives</h1>
                <div>Ranked, approved and loved Beatmapsets by month or year and gamemode they got ranked.</div>
            </div>
            <div class="container">
                <div class="row g-3">
                    <div class="col-12 col-md-6">
                        <div class="card h-100">
                            <div class="card-body d-flex flex-column">
                                <p class="h5 card-title">Monthly</p>
                                <p>Zip per month and gamemode.</p>
                                <Link class="btn btn-primary mt-auto" to="/archives/monthly">Monthly Archives</Link>
                            </div>
                        </div>
                    </div>
                    <div class="col-12 col-md-6">
                        <div class="card h-100">
                            <div class="card-body d-flex flex-column">
                                <p class="h5 card-title">Yearly</p>
                                <p>Zip or torrent per year and gamemode.</p>
                                <Link class="btn btn-primary mt-auto" to="/archives/yearly">Yearly Archives</Link>
                            </div>
                        </div>
                    </div>
                    <div class="col-12 col-md-6">
                        <div class="card h-100">
                            <div class="card-body d-flex flex-column">
                                <p class="h5 card-title">Collections</p>
                                <p>.osdb or osu! stable collection.db per year.</p>
                                <Link class="btn btn-primary mt-auto" to="/archives/collections">Collections</Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

export default Archives