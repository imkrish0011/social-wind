import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { db } from '../lib/firebase';
import { doc, getDoc, collection, query, orderBy, onSnapshot, addDoc, serverTimestamp, updateDoc, increment } from 'firebase/firestore';
import PostItem from '../components/feed/PostItem';
import { useAuth } from '../context/AuthContext';
import Avatar from '../components/common/Avatar';
import Button from '../components/common/Button';
import { ArrowLeft, Send } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

export default function PostDetail() {
    const { postId } = useParams();
    const [post, setPost] = useState(null);
    const [comments, setComments] = useState([]);
    const [newComment, setNewComment] = useState('');
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const { userProfile, currentUser } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        // 1. Fetch Post
        const postRef = doc(db, 'posts', postId);
        const unsubscribePost = onSnapshot(postRef, (doc) => {
            if (doc.exists()) {
                setPost({ id: doc.id, ...doc.data() });
            } else {
                setPost(null);
            }
            setLoading(false);
        });

        // 2. Fetch Comments
        const commentsQuery = query(collection(db, 'posts', postId, 'comments'), orderBy('createdAt', 'desc'));
        const unsubscribeComments = onSnapshot(commentsQuery, (snapshot) => {
            setComments(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        });

        return () => {
            unsubscribePost();
            unsubscribeComments();
        };
    }, [postId]);

    const handleComment = async (e) => {
        e.preventDefault();
        if (!newComment.trim() || !userProfile) return;

        setSending(true);
        try {
            await addDoc(collection(db, 'posts', postId, 'comments'), {
                text: newComment.trim(),
                authorId: currentUser.uid,
                authorName: userProfile.displayName,
                authorUsername: userProfile.username,
                authorPhoto: userProfile.photoURL,
                createdAt: serverTimestamp()
            });

            await updateDoc(doc(db, 'posts', postId), {
                replyCount: increment(1)
            });

            setNewComment('');
        } catch (error) {
            console.error("Failed to comment:", error);
        }
        setSending(false);
    };

    if (loading) return <div className="p-8 text-center text-slate-500">Loading...</div>;
    if (!post) return <div className="p-8 text-center text-slate-500">Post not found</div>;

    return (
        <div className="min-h-screen bg-white">
            {/* Header */}
            <div className="sticky top-0 bg-white/80 backdrop-blur-md z-10 border-b border-slate-100 p-4 flex items-center gap-4">
                <button onClick={() => navigate(-1)} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                    <ArrowLeft className="w-5 h-5 text-slate-700" />
                </button>
                <h1 className="text-lg font-bold">Post</h1>
            </div>

            {/* Main Post */}
            <div className="border-b border-slate-100">
                <PostItem post={post} />
            </div>

            {/* Comment Input */}
            <div className="p-4 border-b border-slate-100">
                <form onSubmit={handleComment} className="flex gap-3">
                    <Avatar src={userProfile?.photoURL} size="md" />
                    <div className="flex-1 relative">
                        <input
                            type="text"
                            placeholder="Post your reply"
                            className="w-full h-10 px-4 rounded-full border border-slate-200 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-all bg-slate-50"
                            value={newComment}
                            onChange={(e) => setNewComment(e.target.value)}
                        />
                        <button
                            type="submit"
                            disabled={!newComment.trim() || sending}
                            className="absolute right-2 top-2 text-brand-600 disabled:opacity-50 disabled:cursor-not-allowed hover:text-brand-700"
                        >
                            <Send className="w-5 h-5" />
                        </button>
                    </div>
                </form>
            </div>

            {/* Comments List */}
            <div className="pb-20">
                {comments.map(comment => (
                    <div key={comment.id} className="p-4 border-b border-slate-50 hover:bg-slate-50 transition-colors">
                        <div className="flex gap-3">
                            <Avatar src={comment.authorPhoto} size="sm" />
                            <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                    <span className="font-bold text-sm">{comment.authorName}</span>
                                    <span className="text-slate-500 text-xs">@{comment.authorUsername}</span>
                                    <span className="text-slate-400 text-xs">· {comment.createdAt?.toDate ? formatDistanceToNow(comment.createdAt.toDate()) : 'just now'}</span>
                                </div>
                                <p className="text-slate-800 text-sm whitespace-pre-wrap">{comment.text}</p>
                            </div>
                        </div>
                    </div>
                ))}
                {comments.length === 0 && (
                    <div className="p-8 text-center text-slate-400 text-sm">No comments yet.</div>
                )}
            </div>
        </div>
    );
}
