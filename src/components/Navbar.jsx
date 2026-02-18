import { Link, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { Star, User, LogOut, Shield, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import AuthModal from './AuthModal';

const Navbar = () => {
    const auth = useAuth() || {};
    const user = auth.user;
    const logout = auth.logout;
    const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const location = useLocation();
    const isAdminPage = location.pathname.startsWith('/admin');

    useEffect(() => {
        setIsMobileMenuOpen(false);
    }, [location]);

    return (
        <>
            <nav className="fixed top-0 left-0 w-full z-50 glass-card border-b border-white/10 px-6 py-4">
                <div className="max-w-7xl mx-auto flex justify-between items-center">
                    {/* Logo and Navigation Links */}
                    {!isAdminPage ? (
                        <>
                            {/* Logo */}
                            <Link to="/" className="flex items-center gap-3 group">
                                <div className="w-12 h-12 rounded-full overflow-hidden border border-starlight-gold group-hover:animate-pulse-glow shadow-[0_0_15px_rgba(244,208,63,0.3)]">
                                    <img src="/star_veda_logo.png" alt="StarVeda Logo" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                                </div>
                                <span className="text-3xl font-display font-bold text-white tracking-[0.15em] uppercase">
                                    Star<span className="text-starlight-gold text-glow">Veda</span>
                                </span>
                            </Link>

                            {/* Navigation Links - Hidden for Admin */}
                            {!user || user.phone !== '9461740508' ? (
                                <div className="hidden md:flex items-center gap-10">
                                    {['Home', 'About', 'Consultations', 'Contact'].map((item) => (
                                        <Link
                                            key={item}
                                            to={item === 'Home' ? '/' : `/${item.toLowerCase()}`}
                                            className="text-gray-300 hover:text-starlight-gold transition-colors font-display tracking-widest uppercase text-sm font-semibold hover:drop-shadow-[0_0_8px_rgba(244,208,63,0.6)]"
                                        >
                                            {item}
                                        </Link>
                                    ))}
                                </div>
                            ) : null}
                        </>
                    ) : (
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full overflow-hidden border border-starlight-gold shadow-[0_0_10px_rgba(244,208,63,0.2)]">
                                <img src="/star_veda_logo.png" alt="StarVeda Logo" className="w-full h-full object-cover" />
                            </div>
                            <span className="text-xl font-display font-bold text-white tracking-[0.1em] uppercase">
                                Admin<span className="text-starlight-gold">Panel</span>
                            </span>
                        </div>
                    )}

                    {/* Auth / Menu Toggle */}
                    <div className="flex items-center gap-4 md:gap-6">
                        {user ? (
                            <div className="flex items-center gap-4 group cursor-pointer relative">
                                <div className="text-right hidden lg:block">
                                    <p className="text-[10px] uppercase font-bold text-starlight-gold tracking-widest">{user.name}</p>
                                    <p className="text-[8px] text-gray-500 font-mono tracking-tighter">{user.phone}</p>
                                </div>
                                <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-starlight-gold group-hover:bg-white/10 transition-all">
                                    <User className="w-5 h-5" />
                                </div>

                                {/* Simple Dropdown Hover */}
                                <div className="absolute top-full right-0 mt-2 w-48 py-2 glass-card border border-white/10 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all">
                                    <button
                                        onClick={logout}
                                        className="w-full px-4 py-2 text-left text-[10px] uppercase font-bold text-gray-400 hover:text-red-400 hover:bg-white/5 flex items-center gap-2"
                                    >
                                        <LogOut className="w-3 h-3" /> Sign Out
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <button
                                onClick={() => setIsAuthModalOpen(true)}
                                className="px-4 md:px-6 py-2 rounded-xl border border-starlight-gold/30 text-starlight-gold text-[10px] uppercase font-bold tracking-widest hover:bg-starlight-gold hover:text-cosmic-black transition-all"
                            >
                                Login
                            </button>
                        )}

                        {/* Mobile Menu Toggle */}
                        {!isAdminPage && (
                            <button
                                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                                className="p-2 md:hidden text-starlight-gold hover:bg-white/5 rounded-lg transition-colors"
                            >
                                {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                            </button>
                        )}
                    </div>
                </div>

                {/* Mobile Navigation Menu */}
                {!isAdminPage && (
                    <div className={`md:hidden fixed inset-0 top-[81px] bg-cosmic-black/95 backdrop-blur-3xl transition-transform duration-300 transform ${isMobileMenuOpen ? 'translate-x-0' : 'translate-x-full'} border-t border-white/10 p-8`}>
                        <div className="flex flex-col gap-6">
                            {['Home', 'About', 'Consultations', 'Contact'].map((item) => (
                                <Link
                                    key={item}
                                    to={item === 'Home' ? '/' : `/${item.toLowerCase()}`}
                                    className="text-xl font-display font-bold text-white tracking-[0.2em] uppercase py-4 border-b border-white/5"
                                >
                                    {item}
                                </Link>
                            ))}
                        </div>
                    </div>
                )}
            </nav>
            <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
        </>
    );
};

export default Navbar;
