import { useState, useEffect } from 'react';
import { UserContext } from './userContext';

export default function UserProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetch('/api/auth/me')
            .then(response => {
                if (response.status === 401)
                    return null;
                if (!response.ok)
                    throw new Error('Failed to fetch account');
                return response.json();
            })
            .then(data => setUser(data))
            .catch(err => setError(err.message))
            .finally(() => setLoading(false));
    }, []);

    return (
        <UserContext.Provider value={{ user, setUser, loading, error, setError }}>
            {children}
        </UserContext.Provider>
    );
}