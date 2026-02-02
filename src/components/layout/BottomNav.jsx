import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Search, PlusSquare, User, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { cn } from '../../lib/utils';
import Avatar from '../common/Avatar';

export default function BottomNav() {
    const { userProfile, logout } = useAuth();

    const navItems = [
        { to: "/", icon: Home, label: "Home" },
        { to: "/search", icon: Search, label: "Search" },
        // Create is special, might open a modal or go to a page. Let's make it a page for now.
        { to: "/create", icon: PlusSquare, label: "Post" },
        // Profile links to current user's profile
        { to: userProfile ? `/u/${userProfile.username}` : "/login", icon: null, label: "Profile", isProfile: true },
    ];

    return (
        <>
            {/* Mobile Bottom Nav */}
            <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50 md:hidden pb-safe">
                <div className="flex justify-around items-center h-16">
                    {navItems.map((item) => (
                        <NavLink
                            key={item.label}
                            to={item.to}
                            className={({ isActive }) => cn(
                                "flex flex-col items-center justify-center w-full h-full text-xs gap-1",
                                isActive ? "text-black font-bold" : "text-gray-500 hover:text-black"
                            )}
                        >
                            {item.isProfile ? (
                                <Avatar src={userProfile?.photoURL} size="sm" className={cn("w-6 h-6", !userProfile && "bg-gray-300")} />
                            ) : (
                                <item.icon className="w-6 h-6" />
                            )}
                            {/* <span className="text-[10px]">{item.label}</span> */}
                        </NavLink>
                    ))}
                </div>
            </nav>

            {/* Desktop Sidebar */}
            <nav className="hidden md:flex flex-col fixed left-0 top-0 bottom-0 w-64 border-r border-gray-200 bg-white p-4">
                <div className="mb-8 p-2">
                    <h1 className="text-2xl font-bold italic tracking-tighter">Social Wind</h1>
                </div>

                <div className="flex-1 space-y-2">
                    {navItems.map((item) => (
                        <NavLink
                            key={item.label}
                            to={item.to}
                            className={({ isActive }) => cn(
                                "flex items-center gap-4 p-3 rounded-full transition-colors text-lg",
                                isActive ? "bg-gray-100 font-bold" : "hover:bg-gray-50 text-gray-700"
                            )}
                        >
                            {item.isProfile ? (
                                <Avatar src={userProfile?.photoURL} size="sm" className="w-7 h-7" />
                            ) : (
                                <item.icon className="w-7 h-7" />
                            )}
                            <span>{item.label}</span>
                        </NavLink>
                    ))}
                    <button onClick={logout} className="flex items-center gap-4 p-3 rounded-full hover:bg-red-50 text-red-600 mt-4 text-lg w-full text-left">
                        <LogOut className="w-7 h-7" />
                        <span>Logout</span>
                    </button>
                </div>

                <div className="p-4">
                    {userProfile && (
                        <div className="flex items-center gap-2">
                            <Avatar src={userProfile.photoURL} size="sm" />
                            <div className="text-sm">
                                <p className="font-bold">{userProfile.displayName}</p>
                                <p className="text-gray-500">@{userProfile.username}</p>
                            </div>
                        </div>
                    )}
                </div>
            </nav>
        </>
    );
}
