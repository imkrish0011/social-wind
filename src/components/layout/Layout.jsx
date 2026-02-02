import React from 'react';
import { Outlet } from 'react-router-dom';
import BottomNav from './BottomNav';

export default function Layout() {
    return (
        <div className="min-h-screen bg-white md:pl-64 pb-16 md:pb-0">
            <main className="max-w-xl mx-auto md:mx-0 md:max-w-2xl w-full min-h-screen border-x border-gray-100">
                <Outlet />
            </main>
            <BottomNav />
        </div>
    );
}
