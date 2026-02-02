import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { db } from '../lib/firebase';
import { collection, query, where, getDocs, limit } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import ProfileHeader from '../components/profile/ProfileHeader';
import FeedList from '../components/feed/FeedList';

export default function Profile() {
    const { username } = useParams();
    const { userProfile: currentUserProfile } = useAuth();
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const isOwnProfile = currentUserProfile?.username === username;

    useEffect(() => {
        async function fetchProfile() {
            if (isOwnProfile) {
                setProfile(currentUserProfile);
                setLoading(false);
                return;
            }

            try {
                setLoading(true);
                const q = query(collection(db, 'users'), where('username', '==', username), limit(1));
                const querySnapshot = await getDocs(q);

                if (querySnapshot.empty) {
                    setError('User not found');
                    setProfile(null);
                } else {
                    setProfile({ id: querySnapshot.docs[0].id, ...querySnapshot.docs[0].data() });
                    setError('');
                }
            } catch (err) {
                console.error(err);
                setError('Failed to load profile');
            } finally {
                setLoading(false);
            }
        }

        if (username) {
            fetchProfile();
        }
    }, [username, isOwnProfile, currentUserProfile]);

    if (loading) return <div className="p-8 text-center text-gray-500">Loading profile...</div>;
    if (error) return <div className="p-8 text-center text-red-500">{error}</div>;
    if (!profile) return <div className="p-8 text-center text-gray-500">User not found</div>;

    return (
        <div>
            <ProfileHeader profile={profile} isOwnProfile={isOwnProfile} />
            <FeedList userId={profile.id} />
        </div>
    );
}
