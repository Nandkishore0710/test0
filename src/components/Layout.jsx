import React, { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import StarBackground from './StarBackground';
import Navbar from './Navbar';

const Layout = ({ children }) => {
    const { user } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();

    useEffect(() => {
        const isAdmin = user?.phone === '9461740508';
        const isPublicPath = !location.pathname.startsWith('/admin');

        if (isAdmin && isPublicPath) {
            navigate('/admin', { replace: true });
        }
    }, [user, location.pathname, navigate]);

    return (
        <div className="relative min-h-screen text-white font-sans selection:bg-starlight-gold selection:text-cosmic-black">
            <StarBackground />


            <Navbar />
            <main className="pt-24 px-4 pb-12 max-w-7xl mx-auto">
                {children}
            </main>
            <footer className="text-center py-6 text-gray-500 text-sm">
                <p>&copy; {new Date().getFullYear()} StarVeda. All rights reserved by the Cosmos.</p>
            </footer>
        </div>
    );
};

export default Layout;
