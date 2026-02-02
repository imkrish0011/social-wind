import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { db } from '../lib/firebase';
import { doc, getDoc, setDoc, serverTimestamp, writeBatch } from 'firebase/firestore';

export default function CreateProfile() {
    const [username, setUsername] = useState('');
    const [displayName, setDisplayName] = useState('');
    const [bio, setBio] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { currentUser } = useAuth();
    const navigate = useNavigate();

    async function handleSubmit(e) {
        e.preventDefault();
        if (!currentUser) return;

        // Basic validation
        if (username.length < 3) {
            return setError('Username must be at least 3 characters');
        }
        const cleanUsername = username.toLowerCase().replace(/[^a-z0-9_]/g, '');
        if (cleanUsername !== username) {
            return setError('Username can only contain letters, numbers, and underscores');
        }

        setLoading(true);
        setError('');

        try {
            // Check uniqueness
            const usernameRef = doc(db, 'usernames', cleanUsername);
            const usernameSnap = await getDoc(usernameRef);

            if (usernameSnap.exists()) {
                throw new Error('Username is already taken');
            }

            // Create profile
            const batch = writeBatch(db);

            // 1. Reserve username
            batch.set(usernameRef, { uid: currentUser.uid });

            // 2. Create user document
            const userRef = doc(db, 'users', currentUser.uid);
            batch.set(userRef, {
                username: cleanUsername,
                displayName: displayName || currentUser.displayName || cleanUsername,
                bio: bio,
                photoURL: currentUser.photoURL || null,
                followersCount: 0,
                followingCount: 0,
                postsCount: 0,
                createdAt: serverTimestamp(),
                searchKeywords: [cleanUsername, displayName, currentUser.email].filter(Boolean)
            });

            await batch.commit();

            // Force reload or redirect
            // The logic in ProtectedRoute/AuthContext needs to detect this change.
            // AuthContext listener might pick it up if we are listening to user doc.
            // Yes, AuthContext listens to `users/{uid}`.

            navigate('/');
        } catch (err) {
            setError(err.message);
        }
        setLoading(false);
    }

    return (
        <div className="min-h-screen bg-white flex flex-col items-center justify-center px-4">
            <div className="w-full max-w-sm">
                <h1 className="text-2xl font-bold mb-2">Create Profile</h1>
                <p className="text-gray-600 mb-6">Choose a unique username to get started.</p>

                {error && <div className="bg-red-100 text-red-700 p-3 rounded mb-4 text-sm">{error}</div>}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Username</label>
                        <div className="relative mt-1">
                            <span className="absolute left-3 top-2 text-gray-400">@</span>
                            <input
                                type="text"
                                required
                                className="pl-7 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-black focus:border-black"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                placeholder="username"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">Display Name</label>
                        <input
                            type="text"
                            required
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-black focus:border-black"
                            value={displayName}
                            onChange={(e) => setDisplayName(e.target.value)}
                            placeholder="John Doe"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">Bio (Optional)</label>
                        <textarea
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-black focus:border-black"
                            rows="3"
                            value={bio}
                            onChange={(e) => setBio(e.target.value)}
                            placeholder="Tell us about yourself..."
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-black text-white py-2 px-4 rounded-md hover:bg-gray-800 disabled:opacity-50"
                    >
                        Create Profile
                    </button>
                </form>
            </div>
        </div>
    );
}
