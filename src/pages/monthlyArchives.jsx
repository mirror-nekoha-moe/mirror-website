import { useState, useEffect } from 'react'
import dayjs from 'dayjs';
import { FaDownload } from 'react-icons/fa';

const MODES = [
    { key: 'std', name: 'Standard' },
    { key: 'taiko', name: 'Taiko' },
    { key: 'catch', name: 'Catch' },
    { key: 'mania', name: 'Mania' },
];

// api sends newest month first
function groupByYear(archives) {
    const years = [];
    for (const archive of archives) {
        const year = archive.month.slice(0, 4);

        let lastYear = years[years.length - 1];
        if (!lastYear || lastYear.year !== year) {
            lastYear = { year, months: [], totals: { std: 0, taiko: 0, catch: 0, mania: 0 } };
            years.push(lastYear);
        }
        lastYear.totals[archive.mode] += archive.beatmapset_count;

        let lastMonth = lastYear.months[lastYear.months.length - 1];
        if (!lastMonth || lastMonth.month !== archive.month) {
            lastMonth = { month: archive.month, counts: { std: 0, taiko: 0, catch: 0, mania: 0 } };
            lastYear.months.push(lastMonth);
        }
        lastMonth[archive.mode] = archive;
        lastMonth.counts[archive.mode] = archive.beatmapset_count;
    }
    return years;
}

function MonthlyArchives() {
    const [archives, setArchives] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetch('/api/archive')
            .then(response => {
                if (!response.ok)
                    throw new Error('Failed to fetch archives');
                return response.json();
            })
            .then(data => setArchives(data))
            .catch(err => setError(err.message));
    }, []);

    let years = [];
    if (archives) {
        years = groupByYear(archives);
    }

    return (
        <>
            <title>osu! Monthly Beatmap Archives | Nekoha</title>
            <meta name="description" content="Download every ranked, approved and loved osu! beatmap as monthly zip archives, one for each mode: standard, taiko, catch and mania." />
            <link rel="canonical" href="https://mirror.nekoha.moe/archives/monthly" />
            <div class="container pt-4 pb-3">
                <h1 class="h2">Monthly Archives</h1>
                <div>Ranked, approved and loved Beatmapsets by month and gamemode they got ranked.</div>
            </div>
            <div class="container">
                {!archives && !error && (
                    <div class="search-loading-bar">
                        <div class="search-loading-bar-value" />
                    </div>
                )}

                {error && (
                    <div class="alert bg-danger" role="alert">
                        {error}
                    </div>
                )}

                {archives && years.length === 0 && (
                    <p>No archives yet</p>
                )}

                {years.length > 0 && (
                    <div class="d-flex flex-wrap gap-1 mb-3">
                        {years.map((year) => (
                            <a class="btn btn-sm btn-primary" href={`#${year.year}`} key={year.year}>{year.year}</a>
                        ))}
                    </div>
                )}

                {years.map((year) => (
                    <div class="card card-body year-section mb-3" id={year.year} key={year.year}>
                        <p class="h5 card-title">{year.year}</p>
                        <table class="table align-middle mb-0">
                            <thead>
                                <tr class="d-none d-md-table-row">
                                    <th class="col-md-4">Month</th>
                                    {MODES.map((mode) => (
                                        <th class="col-md-2" key={mode.key}>{mode.name}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {year.months.map((month) => (
                                    <tr class="d-flex flex-wrap d-md-table-row" key={month.month}>
                                        <td class="col-12 col-md-4 fw-bold">
                                            {dayjs(`${month.month}-01`).format('MMMM')}
                                            <span class="d-md-none fw-normal float-end" title="Standard / Taiko / Catch / Mania">
                                                {`${month.counts.std}/${month.counts.taiko}/${month.counts.catch}/${month.counts.mania}`}
                                            </span>
                                        </td>
                                        {MODES.map((mode) => (
                                            <td class="col-6 col-md-2" key={mode.key}>
                                                {month[mode.key] && (
                                                    <a class="btn btn-sm btn-primary d-flex w-100 justify-content-center align-items-center gap-2" href={month[mode.key].url} title={`${month[mode.key].beatmapset_count} Beatmapsets`}>
                                                        <span class="d-md-none">{mode.name}</span>
                                                        <span>{month[mode.key].size_gb} GB</span>
                                                        <FaDownload />
                                                    </a>
                                                )}
                                                {!month[mode.key] && (
                                                    <span class="btn btn-sm btn-outline-secondary disabled d-flex w-100 justify-content-center align-items-center gap-2">
                                                        <span class="d-md-none">{mode.name}</span>
                                                        <span>-</span>
                                                    </span>
                                                )}
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                            <tfoot>
                                <tr class="d-none d-md-table-row">
                                    <td class="col-md-4 fw-bold">Total</td>
                                    {MODES.map((mode) => (
                                        <td class="col-md-2 text-center" key={mode.key}>
                                            {year.totals[mode.key]} Beatmapsets
                                        </td>
                                    ))}
                                </tr>
                            </tfoot>
                        </table>
                    </div>
                ))}
            </div>
        </>
    );
}

export default MonthlyArchives