import { useState, useEffect } from 'react'
import dayjs from 'dayjs';
import { useUser } from '../components/userContext';

const REFRESH_INTERVAL = 1 * 1000;

function formatDate(date) {
    if (!date) {
        return '-';
    }
    return dayjs(date).format('DD.MM.YYYY HH:mm:ss');
}

function logClass(message) {
    if (message.startsWith('[ERROR]')) {
        return 'text-danger';
    }
    if (message.startsWith('[WARN]')) {
        return 'text-warning';
    }
    return '';
}

function isBoolParam(description) {
    return description.startsWith('bool');
}

function runnerStatus(runner) {
    if (runner.running) {
        return 'running';
    }
    if (runner.error) {
        return 'error';
    }
    return 'idle';
}

function ProgressBar({ progress }) {
    if (!progress) {
        return null;
    }
    const percent = progress.done / progress.total * 100;
    return (
        <>
            <div class="small">{progress.done} / {progress.total} ({percent.toFixed(1)}%)</div>
            <div class="progress">
                <div class="progress-bar" style={{ width: `${percent}%` }} />
            </div>
        </>
    );
}

function toggleClass(active) {
    if (active) {
        return 'btn btn-sm btn-primary';
    }
    return 'btn btn-sm btn-outline-primary';
}

function Admin() {
    const { user, loading } = useUser();
    const [definitions, setDefinitions] = useState([]);
    const [queue, setQueue] = useState([]);
    const [runners, setRunners] = useState([]);
    const [logs, setLogs] = useState([]);
    const [logType, setLogType] = useState('log');
    const [params, setParams] = useState({});
    const [error, setError] = useState(null);

    const loadTasks = () => {
        fetch('/api/admin/tasks')
            .then(response => {
                if (!response.ok)
                    throw new Error('Failed to fetch tasks');
                return response.json();
            })
            .then(data => {
                setDefinitions(data.definitions);
                setQueue(data.queue);
                setRunners(data.runners);
            })
            .catch(err => setError(err.message));
    };

    const loadLogs = () => {
        fetch(`/api/admin/logs?type=${logType}`)
            .then(response => {
                if (!response.ok)
                    throw new Error('Failed to fetch logs');
                return response.json();
            })
            .then(data => setLogs(data))
            .catch(err => setError(err.message));
    };

    useEffect(() => {
        if (!user?.admin)
            return;

        loadTasks();
        loadLogs();
        const timer = setInterval(() => {
            loadTasks();
            loadLogs();
        }, REFRESH_INTERVAL);
        return () => clearInterval(timer);
    }, [user, logType]);

    const setParam = (task, key, value) => {
        setParams({ ...params, [task]: { ...params[task], [key]: value } });
    };

    const runTask = (task) => {
        setError(null);

        const values = params[task] ?? {};
        const taskParams = {};
        for (const key of Object.keys(values)) {
            if (values[key] !== '' && values[key] !== false) {
                taskParams[key] = values[key];
            }
        }

        fetch('/api/admin/tasks', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ task: task, params: taskParams }),
        })
            .then(response => {
                if (!response.ok)
                    throw new Error('Failed to run task');
                setParams({ ...params, [task]: {} });
                loadTasks();
            })
            .catch(err => setError(err.message));
    };

    return (
        <>
            <title>Admin | Nekoha</title>
            <meta name="robots" content="noindex" />
            <div class="container pt-4 pb-3">
                <h1 class="h2">Admin</h1>
                <div>Tasks, mirror log and alerts.</div>
            </div>
            <div class="container">
                {loading && (
                    <div class="search-loading-bar">
                        <div class="search-loading-bar-value" />
                    </div>
                )}

                {error && (
                    <div class="alert bg-danger" role="alert">
                        {error}
                    </div>
                )}

                {!loading && !user?.admin && (
                    <div class="alert bg-danger" role="alert">
                        Not allowed
                    </div>
                )}

                {user?.admin && (
                    <>
                        <div class="card card-body mb-3">
                            <p class="h5 card-title">Tasks</p>
                            {definitions.map(definition => (
                                <div key={definition.task} class="mb-3">
                                    <div class="fw-bold text-primary">{definition.task}</div>
                                    <div class="small mb-2">{definition.description}</div>
                                    <div class="d-flex flex-wrap align-items-center gap-3">
                                        {Object.keys(definition.params).map(key => {
                                            const description = definition.params[key];
                                            const value = params[definition.task]?.[key];
                                            const inputId = `${definition.task}-${key}`;
                                            if (isBoolParam(description)) {
                                                return (
                                                    <div key={key} class="form-check mb-0" title={description}>
                                                        <input type="checkbox" class="form-check-input" id={inputId} checked={value === true} onChange={(e) => setParam(definition.task, key, e.target.checked)} />
                                                        <label class="form-check-label" for={inputId}>{key}</label>
                                                    </div>
                                                );
                                            }
                                            return (
                                                <input key={key} type="text" class="form-control w-auto flex-grow-1" placeholder={`${key}: ${description}`} value={value ?? ''} onChange={(e) => setParam(definition.task, key, e.target.value)} />
                                            );
                                        })}
                                        <button type="button" class="btn btn-primary" onClick={() => runTask(definition.task)}>Run</button>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div class="card card-body mb-3">
                            <p class="h5 card-title">Queue</p>
                            <table class="table align-middle mb-0">
                                <thead>
                                    <tr class="d-none d-xl-table-row">
                                        <th class="col-xl-1">ID</th>
                                        <th class="col-xl-2">Task</th>
                                        <th class="col-xl-1">Status</th>
                                        <th class="col-xl-2">Progress</th>
                                        <th class="col-xl-2">Started</th>
                                        <th class="col-xl-2">Finished</th>
                                        <th class="col-xl-2">Error</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {queue.map(item => (
                                        <tr class="d-flex flex-wrap d-xl-table-row" key={item.id}>
                                            <td class="col-2 col-xl-1 fw-bold">#{item.id}</td>
                                            <td class="col-6 col-xl-2 text-primary" title={JSON.stringify(item.params)}>{item.task}</td>
                                            <td class="col-4 col-xl-1">{item.status}</td>
                                            <td class="col-12 col-xl-2">
                                                <ProgressBar progress={item.progress} />
                                            </td>
                                            <td class="col-6 col-xl-2 small">{formatDate(item.started_at)}</td>
                                            <td class="col-6 col-xl-2 small">{formatDate(item.finished_at)}</td>
                                            <td class="col-12 col-xl-2 small text-danger text-break">{item.error}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <div class="card card-body mb-3">
                            <p class="h5 card-title">Background tasks</p>
                            <table class="table align-middle mb-0">
                                <thead>
                                    <tr class="d-none d-xl-table-row">
                                        <th class="col-xl-2">Task</th>
                                        <th class="col-xl-1">Status</th>
                                        <th class="col-xl-2">Progress</th>
                                        <th class="col-xl-2">Started</th>
                                        <th class="col-xl-2">Finished</th>
                                        <th class="col-xl-2">Next run</th>
                                        <th class="col-xl-1">Error</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {runners.map(runner => (
                                        <tr class="d-flex flex-wrap d-xl-table-row" key={runner.name}>
                                            <td class="col-8 col-xl-2 text-primary">{runner.name}</td>
                                            <td class="col-4 col-xl-1">{runnerStatus(runner)}</td>
                                            <td class="col-12 col-xl-2">
                                                <ProgressBar progress={runner.progress} />
                                            </td>
                                            <td class="col-6 col-xl-2 small">{formatDate(runner.started_at)}</td>
                                            <td class="col-6 col-xl-2 small">{formatDate(runner.finished_at)}</td>
                                            <td class="col-6 col-xl-2 small">{formatDate(runner.next_run_at)}</td>
                                            <td class="col-6 col-xl-1 small text-danger text-break">{runner.error}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <div class="card card-body">
                            <div class="d-flex align-items-center gap-2 mb-2">
                                <p class="h5 card-title mb-0 me-auto">Log</p>
                                <button type="button" class={toggleClass(logType === 'log')} onClick={() => setLogType('log')}>Mirror log</button>
                                <button type="button" class={toggleClass(logType === 'alert')} onClick={() => setLogType('alert')}>Alerts</button>
                            </div>
                            <div class="font-monospace small overflow-auto" style={{ maxHeight: '600px' }}>
                                {logs.map(log => (
                                    <div key={log.id} class={`text-break ${logClass(log.message)}`}>
                                        <span class="text-primary">{formatDate(log.created_at)}</span> {log.message}
                                    </div>
                                ))}
                                {logs.length === 0 && (
                                    <div>Nothing logged yet</div>
                                )}
                            </div>
                        </div>
                    </>
                )}
            </div>
        </>
    );
}

export default Admin