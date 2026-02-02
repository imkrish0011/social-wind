import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { db } from '../../lib/firebase';
import { collection, addDoc, serverTimestamp, updateDoc, doc, increment } from 'firebase/firestore';
import Button from '../common/Button';
import Avatar from '../common/Avatar';
import { useNavigate } from 'react-router-dom';

export default function CreatePost({ className, onPostCreated }) {
    const [text, setText] = useState('');
    const [loading, setLoading] = useState(false);
    const { userProfile, currentUser } = useAuth();
    const navigate = useNavigate();

    async function handleSubmit(e) {
        e.preventDefault();
        if (!text.trim() || !userProfile) return;

        setLoading(true);
        try {
            // Create post document
            await addDoc(collection(db, 'posts'), {
                text: text.trim(),
                authorId: currentUser.uid,
                authorName: userProfile.displayName,
                authorUsername: userProfile.username,
                authorPhoto: userProfile.photoURL,
                createdAt: serverTimestamp(),
                likesCount: 0,
                repostsCount: 0,
                replyCount: 0,
                mentions: [], // Parse mentions later
            });

            // Increment user posts count
            const userRef = doc(db, 'users', currentUser.uid);
            await updateDoc(userRef, {
                postsCount: increment(1)
            });

            setText('');
            if (onPostCreated) onPostCreated();
            else navigate('/'); // Default behavior if page

        } catch (error) {
            console.error("Error creating post:", error);
            alert("Failed to post");
        }
        setLoading(false);
    }

    return (
        <div className={`p-4 border-b border-gray-100 ${className}`}>
            <form onSubmit={handleSubmit}>
                <div className="flex gap-3">
                    <Avatar src={userProfile?.photoURL} size="md" />
                    <div className="flex-1">
                        <textarea
                            className="w-full border-none focus:ring-0 resize-none text-lg placeholder:text-gray-400 min-h-[100px]"
                            placeholder="What's happening?"
                            value={text}
                            onChange={(e) => setText(e.target.value)}
                            disabled={loading}
                        />
                        <div className="flex justify-end pt-2">
                            <Button type="submit" disabled={!text.trim() || loading} size="sm" className="rounded-full px-6">
                                Post
                            </Button>
                        </div>
                    </div>
                </div>
            </form>
        </div>
    );
}
