import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Phone, X, ShieldCheck, ArrowRight, Loader2, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const AuthModal = ({ isOpen, onClose }) => {
    const { requestOtp, verifyOtp, login } = useAuth();
    const navigate = useNavigate();
    const [step, setStep] = useState('phone'); // phone, otp, details
    const [mode, setMode] = useState('login'); // login, register
    const [phone, setPhone] = useState('');
    const [otp, setOtp] = useState('');
    const [name, setName] = useState('');
    const [dob, setDob] = useState('');
    const [tob, setTob] = useState('');
    const [pob, setPob] = useState('');
    const [gender, setGender] = useState('male');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const reset = () => {
        setStep('phone');
        setError('');
        setLoading(false);
        setOtp('');
    };

    const handlePhoneSubmit = async (e) => {
        e.preventDefault();
        if (phone.length < 10) {
            setError('Enter a valid phone number');
            return;
        }
        setLoading(true);
        setError('');

        const result = await requestOtp(phone, mode);
        setLoading(false);
        if (result.success) {
            setStep('otp');
        } else {
            setError(result.error);
        }
    };

    const handleOtpSubmit = async (e) => {
        e.preventDefault();
        if (otp.length !== 4) {
            setError('Enter 4-digit OTP');
            return;
        }
        setLoading(true);
        setError('');

        const result = await verifyOtp(otp);
        setLoading(false);
        if (result.success) {
            onClose();
            if (phone === '9461740508') {
                navigate('/admin');
            }
        } else if (result.error === 'User not found. Please register.') {
            setMode('register');
            setStep('details');
        } else if (mode === 'register' && result.success === false && !result.error.includes('Invalid')) {
            // This case handles when verifyOtp is called during registration flow
            setStep('details');
        } else {
            setError(result.error);
        }
    };

    const handleDetailsSubmit = async (e) => {
        e.preventDefault();
        if (name.length < 2) {
            setError('Enter your full name');
            return;
        }
        if (!dob || !tob || !pob) {
            setError('Please fill all birth details');
            return;
        }
        setLoading(true);
        const result = await verifyOtp(otp, { name, dob, tob, pob, gender });
        setLoading(false);
        if (result.success) {
            onClose();
        } else {
            setError(result.error);
        }
    };

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[500] flex items-center justify-center p-4">
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={onClose}
                    className="absolute inset-0 bg-black/80 backdrop-blur-xl"
                />

                <motion.div
                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: 20 }}
                    className="relative w-full max-w-md glass-card rounded-[2.5rem] border-starlight-gold/20 p-10 flex flex-col shadow-2xl"
                >
                    <button
                        onClick={onClose}
                        className="absolute top-6 right-6 p-2 text-gray-500 hover:text-white hover:bg-white/5 rounded-full transition-all"
                    >
                        <X className="w-6 h-6" />
                    </button>

                    <div className="mb-10 text-center">
                        <div className="w-20 h-20 rounded-3xl bg-starlight-gold/10 flex items-center justify-center text-starlight-gold mx-auto mb-6 border border-starlight-gold/20 relative">
                            <ShieldCheck className="w-10 h-10" />
                            <div className="absolute -inset-2 bg-starlight-gold/5 blur-xl rounded-full animate-pulse"></div>
                        </div>
                        <h3 className="text-3xl font-display font-bold text-white uppercase tracking-widest px-4">
                            {mode === 'login' ? 'Welcome Back' : 'Join the Cosmos'}
                        </h3>
                        <p className="text-gray-400 text-[10px] uppercase tracking-[0.3em] mt-2">
                            Secure Authentication
                        </p>
                    </div>

                    <form className="space-y-6">
                        {step === 'phone' && (
                            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                                <div className="space-y-2">
                                    <label className="text-[10px] uppercase font-bold text-starlight-gold tracking-[0.3em] ml-1">Phone Number</label>
                                    <div className="relative">
                                        <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                                        <input
                                            type="tel"
                                            value={phone}
                                            onChange={(e) => setPhone(e.target.value)}
                                            placeholder="10 Digit Number"
                                            className="w-full bg-white/5 border border-white/10 rounded-2xl pl-12 pr-6 py-5 text-white focus:outline-none focus:border-starlight-gold/50 text-base font-medium"
                                        />
                                    </div>
                                </div>
                                <button
                                    onClick={handlePhoneSubmit}
                                    disabled={loading}
                                    className="w-full mt-8 py-5 bg-gradient-to-r from-starlight-gold to-orange-400 text-cosmic-black font-bold rounded-2xl hover:scale-[1.02] transition-all flex items-center justify-center gap-3 shadow-xl shadow-starlight-gold/20 font-display uppercase tracking-widest"
                                >
                                    {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <>Send OTP <ArrowRight className="w-5 h-5" /></>}
                                </button>
                            </motion.div>
                        )}

                        {step === 'otp' && (
                            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                                <div className="space-y-2">
                                    <label className="text-[10px] uppercase font-bold text-starlight-gold tracking-[0.3em] ml-1">Verification Code</label>
                                    <input
                                        type="text"
                                        maxLength="4"
                                        value={otp}
                                        onChange={(e) => setOtp(e.target.value)}
                                        placeholder="Enter 4-digit OTP"
                                        className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-5 text-center text-3xl font-bold tracking-[1em] text-white focus:outline-none focus:border-starlight-gold/50"
                                    />
                                    <p className="text-[9px] text-gray-400 text-center uppercase tracking-[0.2em] mt-4">
                                        Check your messages for the verification code
                                    </p>
                                </div>
                                <button
                                    onClick={handleOtpSubmit}
                                    disabled={loading}
                                    className="w-full mt-8 py-5 bg-gradient-to-r from-starlight-gold to-orange-400 text-cosmic-black font-bold rounded-2xl hover:scale-[1.02] transition-all flex items-center justify-center gap-3 shadow-xl"
                                >
                                    {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : 'Verify & Continue'}
                                </button>
                                <button
                                    type="button"
                                    onClick={reset}
                                    className="w-full mt-4 text-[10px] text-gray-500 hover:text-white uppercase tracking-widest"
                                >
                                    Change Phone Number
                                </button>
                            </motion.div>
                        )}

                        {step === 'details' && (
                            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
                                <div className="space-y-2">
                                    <label className="text-[10px] uppercase font-bold text-starlight-gold tracking-[0.3em] ml-1">Full Name</label>
                                    <div className="relative">
                                        <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                                        <input
                                            type="text"
                                            value={name}
                                            onChange={(e) => setName(e.target.value)}
                                            placeholder="Your Divine Name"
                                            className="w-full bg-white/5 border border-white/10 rounded-2xl pl-12 pr-6 py-4 text-white focus:outline-none focus:border-starlight-gold/50 text-sm font-medium"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-[10px] uppercase font-bold text-starlight-gold tracking-[0.3em] ml-1">Date of Birth</label>
                                        <input
                                            type="date"
                                            value={dob}
                                            onChange={(e) => setDob(e.target.value)}
                                            className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-4 text-white focus:outline-none focus:border-starlight-gold/50 text-sm font-medium"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] uppercase font-bold text-starlight-gold tracking-[0.3em] ml-1">Time of Birth</label>
                                        <input
                                            type="time"
                                            value={tob}
                                            onChange={(e) => setTob(e.target.value)}
                                            className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-4 text-white focus:outline-none focus:border-starlight-gold/50 text-sm font-medium"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] uppercase font-bold text-starlight-gold tracking-[0.3em] ml-1">Place of Birth</label>
                                    <input
                                        type="text"
                                        value={pob}
                                        onChange={(e) => setPob(e.target.value)}
                                        placeholder="City, Country"
                                        className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-starlight-gold/50 text-sm font-medium"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] uppercase font-bold text-starlight-gold tracking-[0.3em] ml-1">Gender</label>
                                    <div className="flex gap-2">
                                        {['male', 'female', 'other'].map((g) => (
                                            <button
                                                key={g}
                                                type="button"
                                                onClick={() => setGender(g)}
                                                className={`flex-1 py-3 rounded-xl border text-[10px] uppercase font-bold transition-all ${gender === g ? 'bg-starlight-gold border-starlight-gold text-cosmic-black' : 'bg-white/5 border-white/10 text-gray-400'}`}
                                            >
                                                {g}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <button
                                    onClick={handleDetailsSubmit}
                                    disabled={loading}
                                    className="w-full mt-4 py-5 bg-gradient-to-r from-starlight-gold to-orange-400 text-cosmic-black font-bold rounded-2xl hover:scale-[1.02] transition-all flex items-center justify-center gap-3 shadow-xl"
                                >
                                    {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : 'Complete Registration'}
                                </button>
                            </motion.div>
                        )}

                        {error && (
                            <motion.p
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="text-red-400 text-[10px] text-center uppercase font-bold tracking-widest"
                            >
                                {error}
                            </motion.p>
                        )}
                    </form>

                    <div className="mt-10 pt-10 border-t border-white/5 text-center">
                        <p className="text-gray-500 text-[10px] uppercase tracking-widest mb-4">
                            {mode === 'login' ? "Don't have an account?" : "Already have an account?"}
                        </p>
                        <button
                            onClick={() => {
                                setMode(mode === 'login' ? 'register' : 'login');
                                reset();
                            }}
                            className="text-starlight-gold font-bold uppercase tracking-[0.2em] text-xs hover:text-white transition-colors"
                        >
                            {mode === 'login' ? 'Create New Account' : 'Login to Account'}
                        </button>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
};

export default AuthModal;
