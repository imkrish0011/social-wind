import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { Heart, MessageCircle, Repeat } from 'lucide-react';
import Avatar from '../common/Avatar';
import { useAuth } from '../../context/AuthContext';
import { db } from '../../lib/firebase';
import { doc, updateDoc, increment, setDoc, deleteDoc, onSnapshot } from 'firebase/firestore';
import { cn } from '../../lib/utils';

export default function PostItem({ post }) {
    const { id: postId, authorId, authorUsername, authorName, authorPhoto, text, createdAt, replyCount, repostsCount } = post;
    const { currentUser } = useAuth();
    const [liked, setLiked] = useState(false);
    const [reposted, setReposted] = useState(false);
    const [likesCount, setLikesCount] = useState(post.likesCount || 0);
    const [repostsCountState, setRepostsCountState] = useState(post.repostsCount || 0);
    const navigate = useNavigate();

    useEffect(() => {
        if (!currentUser) return;

        const likeRef = doc(db, 'posts', postId, 'likes', currentUser.uid);
        const unsubscribeLike = onSnapshot(likeRef, (doc) => setLiked(doc.exists()));

        const repostRef = doc(db, 'posts', postId, 'reposts', currentUser.uid);
        const unsubscribeRepost = onSnapshot(repostRef, (doc) => setReposted(doc.exists()));

        return () => {
            unsubscribeLike();
            unsubscribeRepost();
        };
    }, [postId, currentUser]);

    useEffect(() => {
        setLikesCount(post.likesCount || 0);
        setRepostsCountState(post.repostsCount || 0);
    }, [post.likesCount, post.repostsCount]);

    let timeAgo = '';
    if (createdAt) {
        const date = createdAt.toDate ? createdAt.toDate() : new Date(createdAt);
        timeAgo = formatDistanceToNow(date, { addSuffix: true }).replace('about ', '');
    }

    const handleLike = async (e) => {
        e.stopPropagation();
        e.preventDefault();
        if (!currentUser) return;

        const postRef = doc(db, 'posts', postId);
        const likeRef = doc(db, 'posts', postId, 'likes', currentUser.uid);

        if (liked) {
            await deleteDoc(likeRef);
            await updateDoc(postRef, { likesCount: increment(-1) });
        } else {
            await setDoc(likeRef, { createdAt: new Date() });
            await updateDoc(postRef, { likesCount: increment(1) });
        }
    };

    const handleRepost = async (e) => {
        e.stopPropagation();
        e.preventDefault();
        if (!currentUser) return;

        const postRef = doc(db, 'posts', postId);
        const repostRef = doc(db, 'posts', postId, 'reposts', currentUser.uid);

        if (reposted) {
            await deleteDoc(repostRef);
            await updateDoc(postRef, { repostsCount: increment(-1) });
        } else {
            await setDoc(repostRef, { createdAt: new Date() });
            await updateDoc(postRef, { repostsCount: increment(1) });
        }
    };

    return (
        <div className="p-4 border-b border-gray-100 hover:bg-gray-50 transition-colors">
            <div className="flex gap-3">
                <Link to={`/u/${authorUsername}`} className="flex-shrink-0">
                    <Avatar src={authorPhoto} alt={authorUsername} />
                </Link>
                <div className="flex-1 min-w-0">
                    <div className="flex items-baseline gap-1">
                        <Link to={`/u/${authorUsername}`} className="font-bold hover:underline truncate">
                            {authorName}
                        </Link>
                        <Link to={`/u/${authorUsername}`} className="text-gray-500 text-sm truncate">
                            @{authorUsername}
                        </Link>
                        <span className="text-gray-400 text-xs">· {timeAgo}</span>
                    </div>

                    <div className="mt-1 text-gray-900 whitespace-pre-wrap break-words">
                        {text.split(/(@[\w_]+)/g).map((part, i) => {
                            if (part.startsWith('@')) {
                                const username = part.slice(1);
                                return (
                                    <Link key={i} to={`/u/${username}`} className="text-blue-500 hover:underline" onClick={(e) => e.stopPropagation()}>
                                        {part}
                                    </Link>
                                );
                            }
                            return part;
                        })}
                    </div>

                    <div className="flex justify-between items-center mt-3 max-w-xs text-gray-500 text-sm">
                        <button className="flex items-center gap-1 hover:text-blue-500 transition-colors group">
                            <MessageCircle className="w-4 h-4 group-hover:bg-blue-50 rounded-full" />
                            <span>{replyCount || 0}</span>
                        </button>
                        <button className="flex items-center gap-1 hover:text-green-500 transition-colors group">
                            <Repeat className="w-4 h-4 group-hover:bg-green-50 rounded-full" />
                            <span>{repostsCount || 0}</span>
                        </button>
                        <button onClick={handleLike} className={cn("flex items-center gap-1 hover:text-red-500 transition-colors group", liked && "text-red-500")}>
                            <Heart className={cn("w-4 h-4 group-hover:bg-red-50 rounded-full", liked && "fill-current")} />
                            <span>{likesCount}</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
