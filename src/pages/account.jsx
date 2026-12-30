import { useState } from 'react'
import { useUser } from '../components/userContext';

const MAX_API_KEYS = 5;

function Account() {
    const { user, setUser, loading, error, setError } = useUser();
    const [keyName, setKeyName] = useState('');

    const generateKey = (e) => {
        e.preventDefault();
        setError(null);
        fetch('/api/auth/api-keys', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: keyName }),
        })
            .then(response => {
                if (!response.ok)
                    throw new Error('Failed to generate API key');
                return response.json();
            })
            .then(data => {
                setUser({ ...user, api_keys: [...user.api_keys, data] });
                setKeyName('');
            })
            .catch(err => setError(err.message));
    };

    const deleteKey = (id) => {
        setError(null);
        fetch(`/api/auth/api-keys/${id}`, { method: 'DELETE' })
            .then(response => {
                if (!response.ok)
                    throw new Error('Failed to delete API key');
                const apiKeys = user.api_keys.filter(apiKey => apiKey.id !== id);
                setUser({ ...user, api_keys: apiKeys });
            })
            .catch(err => setError(err.message));
    };

    const enterGiveaway = () => {
        setError(null);
        fetch('/api/auth/giveaway', { method: 'POST' })
            .then(response => {
                if (!response.ok)
                    throw new Error('Failed to enter giveaway');
                setUser({ ...user, giveaway_entered: true });
            })
            .catch(err => setError(err.message));
    };

    const logout = () => {
        setError(null);
        fetch('/api/auth/logout', { method: 'POST' })
            .then(response => {
                if (!response.ok)
                    throw new Error('Failed to log out');
                setUser(null);
            })
            .catch(err => setError(err.message));
    };

    return (
        <>
            <title>Account | Nekoha</title>
            <meta name="robots" content="noindex" />
            <div className="container pt-4 pb-3">
                <h1 className="h2">Account</h1>
                <div>Your osu! login and API keys.</div>
            </div>
            <div className="container">
                {loading && (
                    <div className="search-loading-bar">
                        <div className="search-loading-bar-value" />
                    </div>
                )}

                {error && (
                    <div className="alert bg-danger" role="alert">
                        {error}
                    </div>
                )}

                {!loading && !user && (
                    <a className="btn btn-primary" href="/api/auth/login">Login with osu!</a>
                )}

                {user && (
                    <>
                        <div className="card card-body mb-3">
                            <div className="d-flex align-items-center gap-3">
                                <img src={user.avatar_url} width="64" height="64" className="rounded" alt="" />
                                <a className="h5 mb-0 text-truncate" href={`https://osu.ppy.sh/users/${user.id}`} target="_blank">{user.username}</a>
                                <button type="button" className="btn btn-danger ms-auto" onClick={logout}>Logout</button>
                            </div>
                        </div>

                        <div className="card card-body mb-3">
                            <p className="h5 card-title">osu! supporter giveaway</p>
                            <div>
                                <button type="button" className="btn btn-primary" onClick={enterGiveaway} disabled={user.giveaway_entered}>
                                    {user.giveaway_entered && 'Entered'}
                                    {!user.giveaway_entered && 'Enter giveaway'}
                                </button>
                            </div>
                        </div>

                        <div className="card card-body">
                            <p className="h5 card-title">API Keys ({user.api_keys.length}/{MAX_API_KEYS})</p>
                            {user.api_keys.map(apiKey => (
                                <div key={apiKey.id} className="mb-3">
                                    <div className="fw-bold text-primary mb-2">{apiKey.name}</div>
                                    <div className="input-group">
                                        <input type="text" className="form-control font-monospace" value={apiKey.key} readOnly />
                                        <button type="button" className="btn btn-primary" onClick={() => navigator.clipboard.writeText(apiKey.key)}>Copy</button>
                                        <button type="button" className="btn btn-danger" onClick={() => deleteKey(apiKey.id)}>Delete</button>
                                    </div>
                                </div>
                            ))}
                            <form className="input-group" onSubmit={generateKey}>
                                <input type="text" className="form-control" placeholder="Key name" value={keyName} onChange={(e) => setKeyName(e.target.value)} maxLength="50" required />
                                <button type="submit" className="btn btn-primary" disabled={user.api_keys.length >= MAX_API_KEYS}>Generate API key</button>
                            </form>
                        </div>
                    </>
                )}
            </div>
        </>
    );
}

export default Account