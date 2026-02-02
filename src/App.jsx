import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Home from './pages/Home';
import Search from './pages/Search';
import Profile from './pages/Profile';
import CreateProfile from './pages/CreateProfile';
import CreatePostPage from './pages/CreatePostPage';
import PostDetail from './pages/PostDetail';
import ProtectedRoute from './components/layout/ProtectedRoute';
import Layout from './components/layout/Layout';
import { useAuth } from './context/AuthContext';

function App() {
    const { userProfile, loading, currentUser } = useAuth();

    if (loading) return <div className="h-screen flex items-center justify-center">Loading...</div>;

    return (
        <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />

            <Route path="/create-profile" element={
                currentUser && !userProfile ? <CreateProfile /> : <Navigate to="/" />
            } />

            <Route element={
                <ProtectedRoute>
                    {currentUser && !userProfile ? <Navigate to="/create-profile" /> : <Layout />}
                </ProtectedRoute>
            }>
                <Route path="/" element={<Home />} />
                <Route path="/create" element={<CreatePostPage />} />
                <Route path="/post/:postId" element={<PostDetail />} />
                <Route path="/search" element={<Search />} />
                <Route path="/u/:username" element={<Profile />} />
            </Route>

            <Route path="*" element={<Navigate to="/" />} />
        </Routes>
    );
}

export default App;
