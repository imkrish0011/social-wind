import React, { useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { collection, query, where, getDocs, limit, orderBy, startAt, endAt } from 'firebase/firestore';
import { Link } from 'react-router-dom';
import Avatar from '../components/common/Avatar';
import Input from '../components/common/Input';
import { Search as SearchIcon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Search() {
    const [searchTerm, setSearchTerm] = useState('');
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const { userProfile } = useAuth(); // Could use recent searches later

    useEffect(() => {
        const delayDebounceFn = setTimeout(async () => {
            if (searchTerm.trim().length < 2) {
                setResults([]);
                return;
            }

            setLoading(true);
            try {
                const term = searchTerm.toLowerCase();
                // Simple prefix search using startAt/endAt
                // Note: This requires an index usually, but simple queries might work.
                // Better: store searchKeywords array in user doc (I did this in CreateProfile)

                // Let's use the 'searchKeywords' array-contains approach if exact match? 
                // No, 'array-contains' is exact match.
                // Prefix search: orderBy('username').startAt(term).endAt(term + '\uf8ff')

                const q = query(
                    collection(db, 'users'),
                    orderBy('username'),
                    startAt(term),
                    endAt(term + '\uf8ff'),
                    limit(10)
                );

                const querySnapshot = await getDocs(q);
                const users = querySnapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                }));
                setResults(users);
            } catch (error) {
                console.error("Search error", error);
            } finally {
                setLoading(false);
            }
        }, 500);

        return () => clearTimeout(delayDebounceFn);
    }, [searchTerm]);

    return (
        <div className="min-h-screen bg-white">
            <div className="p-4 border-b border-gray-100 sticky top-0 bg-white z-10">
                <div className="relative">
                    <SearchIcon className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
                    <Input
                        className="pl-10 rounded-full bg-gray-100 border-none focus:ring-1 focus:ring-black"
                        placeholder="Search users..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            <div className="p-4">
                {loading && <div className="text-center text-gray-500">Searching...</div>}

                {!loading && results.length > 0 && (
                    <div className="space-y-4">
                        {results.map(user => (
                            <Link key={user.id} to={`/u/${user.username}`} className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-lg transition-colors">
                                <Avatar src={user.photoURL} size="md" />
                                <div>
                                    <div className="font-bold">{user.displayName}</div>
                                    <div className="text-gray-500 text-sm">@{user.username}</div>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}

                {!loading && searchTerm.length >= 2 && results.length === 0 && (
                    <div className="text-center text-gray-500 mt-8">No users found.</div>
                )}

                {!searchTerm && (
                    <div className="text-center text-gray-400 mt-8 text-sm">Try searching for people to follow.</div>
                )}
            </div>
        </div>
    );
}
