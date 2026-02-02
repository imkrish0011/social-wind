import React, { useEffect, useState } from 'react';
import { db } from '../../lib/firebase';
import { collection, query, orderBy, limit, onSnapshot, where } from 'firebase/firestore';
import PostItem from './PostItem';

export default function FeedList({ userId }) {
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        setLoading(true);
        let q;
        if (userId) {
            q = query(collection(db, 'posts'), where('authorId', '==', userId), orderBy('createdAt', 'desc'), limit(50));
        } else {
            q = query(collection(db, 'posts'), orderBy('createdAt', 'desc'), limit(50));
        }

        // Real-time listener
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const postsData = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
            setPosts(postsData);
            setLoading(false);
        }, (error) => {
            console.error("Error fetching feed:", error);
            setLoading(false);
        });

        return () => unsubscribe();
    }, [userId]);

    if (loading) {
        return <div className="p-8 text-center text-gray-400">Loading feed...</div>;
    }

    return (
        <div>
            {posts.length === 0 ? (
                <div className="p-8 text-center text-gray-500">
                    {userId ? "This user hasn't posted yet." : "No posts yet. Be the first to post!"}
                </div>
            ) : (
                posts.map(post => (
                    <PostItem key={post.id} post={post} />
                ))
            )}
        </div>
    );
}
