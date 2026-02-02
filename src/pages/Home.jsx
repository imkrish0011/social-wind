import React from 'react';
import FeedList from '../components/feed/FeedList';
import CreatePost from '../components/feed/CreatePost';

export default function Home() {
    return (
        <div>
            <div className="sticky top-0 bg-white/80 backdrop-blur-md z-10 border-b border-gray-100 p-4">
                <h1 className="text-xl font-bold">Home</h1>
            </div>
            <div className="hidden md:block">
                <CreatePost />
            </div>
            <FeedList />
        </div>
    );
}
