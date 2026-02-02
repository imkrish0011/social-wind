import React, { useState, useEffect } from 'react';
import Avatar from '../common/Avatar';
import Button from '../common/Button';
import { useAuth } from '../../context/AuthContext';
import { db } from '../../lib/firebase';
import { doc, onSnapshot, setDoc, deleteDoc, updateDoc, increment, serverTimestamp } from 'firebase/firestore';

export default function ProfileHeader({ profile, isOwnProfile }) {
    const { currentUser } = useAuth();
    const [isFollowing, setIsFollowing] = useState(false);
    const [followersCount, setFollowersCount] = useState(profile.followersCount || 0);
    const [followingCount, setFollowingCount] = useState(profile.followingCount || 0);

    useEffect(() => {
        // Update local counts when profile prop updates
        setFollowersCount(profile.followersCount || 0);
        setFollowingCount(profile.followingCount || 0);
    }, [profile]);

    useEffect(() => {
        if (!currentUser || isOwnProfile) return;

        // Check if following
        const followRef = doc(db, 'users', profile.id, 'followers', currentUser.uid);
        const unsubscribe = onSnapshot(followRef, (doc) => {
            setIsFollowing(doc.exists());
        });
        return () => unsubscribe();
    }, [currentUser, profile.id, isOwnProfile]);

    const handleFollow = async () => {
        if (!currentUser) return;

        // Optimistic UI updates could be tricky with real-time listeners, but let's trust the listener or update safely

        const targetUserRef = doc(db, 'users', profile.id);
        const currentUserRef = doc(db, 'users', currentUser.uid);
        const followRef = doc(db, 'users', profile.id, 'followers', currentUser.uid);
        const followingRef = doc(db, 'users', currentUser.uid, 'following', profile.id);;

        try {
            if (isFollowing) {
                // Unfollow
                await deleteDoc(followRef);
                await deleteDoc(followingRef);

                await updateDoc(targetUserRef, { followersCount: increment(-1) });
                await updateDoc(currentUserRef, { followingCount: increment(-1) });
            } else {
                // Follow
                await setDoc(followRef, { timestamp: serverTimestamp() });
                await setDoc(followingRef, { timestamp: serverTimestamp() });

                await updateDoc(targetUserRef, { followersCount: increment(1) });
                await updateDoc(currentUserRef, { followingCount: increment(1) });
            }
        } catch (error) {
            console.error("Error following/unfollowing:", error);
        }
    };

    if (!profile) return null;

    return (
        <div className="p-4 border-b border-gray-100">
            <div className="flex justify-between items-start">
                <div>
                    <h2 className="text-xl font-bold">{profile.displayName}</h2>
                    <p className="text-gray-500 text-sm">@{profile.username}</p>
                </div>
                <Avatar src={profile.photoURL} size="lg" />
            </div>

            <div className="mt-4">
                <p className="text-gray-800 whitespace-pre-wrap">{profile.bio || "No bio yet."}</p>
            </div>

            <div className="flex items-center gap-6 mt-4 text-sm">
                <div className="flex items-center gap-1">
                    <span className="font-bold">{followingCount}</span>
                    <span className="text-gray-500">Following</span>
                </div>
                <div className="flex items-center gap-1">
                    <span className="font-bold">{followersCount}</span>
                    <span className="text-gray-500">Followers</span>
                </div>
            </div>

            <div className="mt-4">
                {isOwnProfile ? (
                    <Button variant="outline" className="w-full h-9 rounded-md" onClick={() => alert("Edit coming soon!")}>
                        Edit Profile
                    </Button>
                ) : (
                    <Button
                        className="w-full h-9 rounded-md"
                        variant={isFollowing ? "outline" : "primary"}
                        onClick={handleFollow}
                    >
                        {isFollowing ? "Unfollow" : "Follow"}
                    </Button>
                )}
            </div>
        </div>
    );
}
