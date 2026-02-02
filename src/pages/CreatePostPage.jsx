import React from 'react';
import CreatePost from '../components/feed/CreatePost';
import { useNavigate } from 'react-router-dom';
import { X } from 'lucide-react';

export default function CreatePostPage() {
    const navigate = useNavigate();
    return (
        <div className="min-h-screen bg-white">
            <div className="flex items-center p-4 border-b border-gray-100">
                <button onClick={() => navigate(-1)} className="mr-4">
                    <X className="w-6 h-6" />
                </button>
                <span className="font-bold">New Post</span>
            </div>
            <CreatePost onPostCreated={() => navigate('/')} className="border-b-0" />
        </div>
    );
}
