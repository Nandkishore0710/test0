import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, Send, Clock, User, ShieldCheck, Lock, AlertCircle, Image as ImageIcon, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { usePayment } from '../context/PaymentContext';
import { useAuth } from '../context/AuthContext';

const safeFormatTime = (ts) => {
    if (!ts) return "";
    try {
        const date = ts?.toDate ? ts.toDate() : new Date(ts);
        if (isNaN(date.getTime())) return "";
        return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    } catch (e) {
        return "";
    }
};

const ChatMessage = ({ msg, isMe }) => {
    if (!msg) return null;
    return (
        <motion.div
            initial={{ opacity: 0, x: isMe ? 20 : -20 }}
            animate={{ opacity: 1, x: 0 }}
            className={`flex ${isMe ? 'justify-end' : 'justify-start'} mb-4`}
        >
            <div className={`max-w-[80%] p-4 rounded-2xl ${isMe ? 'bg-starlight-gold text-cosmic-black rounded-tr-none' : 'bg-white/10 text-white rounded-tl-none border border-white/5'
                }`}>
                {msg.image && (
                    <div className="mb-2 rounded-xl overflow-hidden border border-white/10">
                        <img src={msg.image} alt="Sent" className="max-w-full h-auto object-cover max-h-[300px]" />
                    </div>
                )}
                {msg.text && <p className="text-sm font-medium">{msg.text}</p>}
                <span className="text-[8px] opacity-70 block mt-1 text-right font-bold uppercase tracking-tighter">
                    {safeFormatTime(msg.timestamp)}
                </span>
            </div>
        </motion.div>
    );
};

const Consultations = () => {
    const { payments, currentPaymentId, paymentStatus, sendMessage, setCurrentPaymentId } = usePayment();
    const [inputText, setInputText] = useState('');
    const chatEndRef = useRef(null);
    const fileInputRef = useRef(null);
    const [timeLeft, setTimeLeft] = useState(null);
    const [viewingHistory, setViewingHistory] = useState(false);

    const { user } = useAuth();
    const userPayments = Object.values(payments || {}).filter(p => p.phone === user?.phone);

    // Timer Logic
    useEffect(() => {
        const payment = payments && currentPaymentId ? payments[currentPaymentId] : null;
        if (!payment || payment.status !== 'verified' || !payment?.sessionStartTime) {
            setTimeLeft(null);
            return;
        }

        let duration = 15 * 60;
        if (payment.isTrial) {
            duration = 7 * 60;
        } else if (payment.amount === '1000') {
            duration = 30 * 60;
        }

        const sessionStartTs = payment.sessionStartTime;
        const startDate = sessionStartTs?.toDate ? sessionStartTs.toDate() : new Date(sessionStartTs);
        const startTime = startDate.getTime();

        if (isNaN(startTime)) return;

        const updateTimer = () => {
            const now = new Date().getTime();
            const elapsed = Math.floor((now - startTime) / 1000);
            const remaining = Math.max(0, duration - elapsed);
            setTimeLeft(remaining);
        };

        updateTimer();
        const interval = setInterval(updateTimer, 1000);
        return () => clearInterval(interval);
    }, [payments, currentPaymentId]);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [payments, currentPaymentId]);

    const handleSend = (e) => {
        e.preventDefault();
        const payment = payments[currentPaymentId];
        if (!inputText.trim() || !isSessionActive(payment)) return;
        sendMessage(currentPaymentId, inputText, 'user');
        setInputText('');
    };

    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        const payment = payments[currentPaymentId];
        if (file && isSessionActive(payment)) {
            const reader = new FileReader();
            reader.onloadend = () => {
                sendMessage(currentPaymentId, '', 'user', reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const formatTime = (seconds) => {
        if (seconds === null || isNaN(seconds)) return "00:00";
        const m = Math.floor(seconds / 60);
        const s = Math.floor(seconds % 60);
        return `${m}:${s.toString().padStart(2, '0')}`;
    };

    const isSessionActive = (p) => {
        if (!p || !p.date || !p.time || p.status !== 'verified') return false;
        try {
            const today = new Date();
            const appointmentDate = new Date(p.date);
            const todayStr = today.toDateString();
            const appDateStr = appointmentDate.toDateString();

            if (appDateStr !== todayStr) return false;

            const timeRange = p.time;
            const startTimeStr = timeRange.split(' - ')[0];
            const endTimeStr = timeRange.split(' - ')[1];

            const parseTime = (str) => {
                const [time, modifier] = (str || "").trim().split(' ');
                let [hours, minutes] = (time || "0:0").split(':');
                hours = parseInt(hours || "0");
                minutes = parseInt(minutes || "0");
                if (modifier === 'PM' && hours !== 12) hours += 12;
                if (modifier === 'AM' && hours === 12) hours = 0;
                const d = new Date();
                d.setHours(hours, minutes, 0, 0);
                return d;
            };

            const start = parseTime(startTimeStr);
            const end = parseTime(endTimeStr);
            const bufferStart = new Date(start.getTime() - 5 * 60000);

            return today >= bufferStart && today <= end;
        } catch (err) {
            return false;
        }
    };

    // --- RENDER LOGIC ---
    try {
        const payment = payments && currentPaymentId ? payments[currentPaymentId] : null;
        const messages = payment?.messages || [];

        // SESSION LIST VIEW
        if (!currentPaymentId || viewingHistory) {
            return (
                <div className="min-h-[90vh] py-20 px-4 max-w-4xl mx-auto flex flex-col h-full bg-[url('https://www.transparenttextures.com/patterns/stardust.png')]">
                    <div className="flex justify-between items-center mb-10">
                        <div>
                            <h2 className="text-3xl font-display font-bold text-white uppercase tracking-[0.2em] mb-2">My Sessions</h2>
                            <p className="text-gray-500 text-[10px] uppercase tracking-widest">History of your spiritual consultations</p>
                        </div>
                        {currentPaymentId && (
                            <button
                                onClick={() => setViewingHistory(false)}
                                className="px-6 py-2 bg-white/5 hover:bg-white/10 text-white rounded-xl text-[10px] font-bold uppercase tracking-widest border border-white/5 transition-all"
                            >
                                Back to Chat
                            </button>
                        )}
                    </div>

                    <div className="space-y-4">
                        {userPayments.length === 0 ? (
                            <div className="glass-card p-20 text-center rounded-[3rem] border-dashed border-white/10 opacity-60">
                                <MessageSquare className="w-12 h-12 text-gray-600 mx-auto mb-4" />
                                <p className="text-gray-500 font-display tracking-widest uppercase text-sm">No sessions booked yet</p>
                                <button onClick={() => window.location.href = '/#plans'} className="mt-8 text-starlight-gold font-bold text-xs uppercase tracking-widest hover:text-white transition-all">View Plans & Book</button>
                            </div>
                        ) : (
                            userPayments.map(p => (
                                <motion.div
                                    key={p.id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    onClick={() => {
                                        setCurrentPaymentId(p.id);
                                        setViewingHistory(false);
                                    }}
                                    className={`glass-card p-6 rounded-3xl border border-white/5 hover:border-starlight-gold/30 hover:bg-white/5 transition-all cursor-pointer group flex items-center justify-between ${currentPaymentId === p.id ? 'border-starlight-gold/50 bg-starlight-gold/5' : ''}`}
                                >
                                    <div className="flex items-center gap-6">
                                        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all ${p.status === 'verified' ? 'bg-starlight-gold/10 text-starlight-gold' : 'bg-white/5 text-gray-500'}`}>
                                            {isSessionActive(p) ? <MessageSquare className="w-6 h-6 animate-pulse" /> : <Clock className="w-6 h-6" />}
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-3 mb-1">
                                                <h3 className="text-white font-bold font-display uppercase tracking-widest text-sm">{p.time}</h3>
                                                {isSessionActive(p) && (
                                                    <span className="px-2 py-0.5 bg-green-500/20 text-green-400 text-[8px] font-bold uppercase rounded-full border border-green-500/20">Active Now</span>
                                                )}
                                                {p.status === 'pending' && (
                                                    <span className="px-2 py-0.5 bg-starlight-gold/20 text-starlight-gold text-[8px] font-bold uppercase rounded-full border border-starlight-gold/20">Verifying</span>
                                                )}
                                            </div>
                                            <p className="text-gray-500 text-[10px] uppercase tracking-widest font-bold">{p.date}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <div className="text-right hidden sm:block">
                                            <p className="text-[9px] text-gray-600 uppercase font-bold mb-1">Messages</p>
                                            <p className="text-white font-mono text-sm">{(p.messages || []).length}</p>
                                        </div>
                                        <ChevronRight className="w-5 h-5 text-gray-700 group-hover:text-starlight-gold transition-colors" />
                                    </div>
                                </motion.div>
                            ))
                        )}
                    </div>
                </div>
            );
        }

        // CHAT VIEW
        return (
            <div className="min-h-[90vh] py-20 px-4 max-w-4xl mx-auto flex flex-col h-full relative">
                <div className="glass-card flex-1 rounded-[2.5rem] border-starlight-gold/20 flex flex-col overflow-hidden shadow-2xl bg-black/40">
                    <div className="bg-white/5 p-6 border-b border-white/10 flex items-center justify-between backdrop-blur-md">
                        <div className="flex items-center gap-4">
                            <button
                                onClick={() => setViewingHistory(true)}
                                className="w-10 h-10 rounded-xl bg-white/5 hover:bg-white/10 flex items-center justify-center text-gray-400 hover:text-white transition-all border border-white/5"
                            >
                                <ChevronLeft className="w-5 h-5" />
                            </button>
                            <div>
                                <h3 className="text-white font-bold font-display uppercase tracking-widest text-[10px]">Consultation Session</h3>
                                <div className="flex items-center gap-2 text-[8px] text-starlight-gold font-bold uppercase tracking-widest opacity-70">
                                    {payment?.time} • {payment?.date}
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-4">
                            {isSessionActive(payment) ? (
                                <div className={`flex items-center gap-3 px-4 py-2 rounded-xl border transition-all duration-500 ${timeLeft < 60 ? 'bg-red-500/20 border-red-500/40 text-red-400' : 'bg-starlight-gold/10 border-starlight-gold/20 text-starlight-gold'}`}>
                                    <div className="flex flex-col items-end">
                                        <span className="text-[8px] uppercase tracking-widest opacity-50 font-bold">Time Left</span>
                                        <span className="font-mono font-bold text-xl leading-none">{formatTime(timeLeft)}</span>
                                    </div>
                                    <Clock className={`w-5 h-5 ${timeLeft < 60 ? 'animate-pulse' : ''}`} />
                                </div>
                            ) : (
                                <div className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-gray-500">
                                    <span className="text-[8px] uppercase tracking-widest font-bold">Session Locked</span>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto p-8 space-y-6 scrollbar-hide min-h-[500px] bg-[url('https://www.transparenttextures.com/patterns/stardust.png')]">
                        {messages.length === 0 ? (
                            <div className="h-full flex flex-col items-center justify-center text-center p-10 opacity-30">
                                <MessageSquare className="w-12 h-12 text-starlight-gold/20 mb-4" />
                                <p className="text-[8px] uppercase tracking-[0.3em] text-white">No messages in this cosmic alignment</p>
                            </div>
                        ) : (
                            messages.map((msg) => (
                                msg && <ChatMessage key={msg.id} msg={msg} isMe={msg.sender === 'user'} />
                            ))
                        )}
                        <div ref={chatEndRef} />
                    </div>

                    {isSessionActive(payment) ? (
                        <form onSubmit={handleSend} className="p-6 bg-white/5 border-t border-white/10 flex gap-4 backdrop-blur-md">
                            <input type="file" accept="image/*" ref={fileInputRef} className="hidden" onChange={handleImageUpload} />
                            <button type="button" onClick={() => fileInputRef.current?.click()} className="p-4 rounded-2xl bg-white/5 text-gray-400 hover:text-starlight-gold border border-white/10 transition-all">
                                <ImageIcon className="w-6 h-6" />
                            </button>
                            <input
                                type="text"
                                value={inputText}
                                onChange={(e) => setInputText(e.target.value)}
                                placeholder="Type your query..."
                                className="flex-1 bg-black/40 border border-white/10 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-starlight-gold/50 text-sm"
                            />
                            <button type="submit" className="bg-starlight-gold text-cosmic-black p-4 rounded-2xl hover:scale-105 transition-all">
                                <Send className="w-6 h-6" />
                            </button>
                        </form>
                    ) : (
                        <div className="p-10 bg-white/5 text-center border-t border-white/10 backdrop-blur-xl">
                            <div className="flex flex-col items-center gap-3 text-gray-500 uppercase font-bold tracking-[0.3em] text-[10px]">
                                <Lock className="w-5 h-5 mb-2 opacity-30" />
                                <span>Session Archived</span>
                                <p className="opacity-50 mt-1">This chat is read-only as the slot has passed</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        );
    } catch (err) {
        return (
            <div className="min-h-screen flex items-center justify-center p-10 text-white bg-red-900/20">
                <div className="max-w-md text-center">
                    <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
                    <h1 className="text-xl font-bold mb-2">Celestial Error</h1>
                    <p className="text-xs font-mono text-red-300 opacity-80 break-words">{err.message}</p>
                    <button onClick={() => window.location.reload()} className="mt-6 px-6 py-2 bg-white/10 rounded-xl text-[10px] uppercase font-bold tracking-widest">Retry Connection</button>
                </div>
            </div>
        );
    }
};

export default Consultations;
