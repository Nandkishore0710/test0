import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, X, Clock, IndianRupee, ShieldCheck, Star, Calendar, MessageSquare, Send, User, ChevronLeft, Image as ImageIcon, Mail } from 'lucide-react';
import { usePayment } from '../context/PaymentContext';
import { db } from '../firebase';
import { collection, onSnapshot, query, orderBy, getDocs, doc, updateDoc, deleteDoc } from 'firebase/firestore';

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

const ChatModal = ({ paymentId, onClose, sendMessage }) => {
    const { payments } = usePayment();
    const payment = payments[paymentId];
    if (!payment) return null;

    const [inputText, setInputText] = useState('');
    const chatEndRef = useRef(null);
    const fileInputRef = useRef(null);
    const messages = payment.messages || [];

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const handleSend = (e) => {
        e.preventDefault();
        if (!inputText.trim()) return;
        sendMessage(paymentId, inputText, 'pandit');
        setInputText('');
    };

    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                sendMessage(paymentId, '', 'pandit', reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-end md:p-6 p-0">
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={onClose}
                className="absolute inset-0 bg-black/80 backdrop-blur-md"
            />

            <motion.div
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                className="relative w-full max-w-4xl h-full glass-card border-l border-starlight-gold/20 flex flex-col md:flex-row shadow-2xl bg-cosmic-black overflow-hidden"
            >
                <div className="w-full md:w-80 border-b md:border-b-0 md:border-r border-white/10 bg-white/5 flex flex-col overflow-y-auto scrollbar-hide shrink-0 max-h-[40vh] md:max-h-full">
                    <div className="p-8 border-b border-white/10">
                        <div className="w-20 h-20 rounded-3xl bg-starlight-gold/10 flex items-center justify-center text-starlight-gold mx-auto mb-4 border border-starlight-gold/20">
                            <User className="w-10 h-10" />
                        </div>
                        <h3 className="text-xl font-display font-bold text-white text-center uppercase tracking-widest">{payment.name || 'User'}</h3>
                    </div>

                    <div className="p-8 space-y-8">
                        <div>
                            <h4 className="text-[10px] uppercase font-bold text-gray-500 tracking-[0.3em] mb-4">Kundali Details</h4>
                            <div className="space-y-6">
                                {[
                                    { label: 'Name', value: payment.name },
                                    { label: 'Phone', value: payment.phone },
                                    { label: 'Date of Birth', value: payment.dob },
                                    { label: 'Time of Birth', value: payment.tob },
                                    { label: 'Place of Birth', value: payment.pob },
                                    { label: 'Amount', value: `₹${payment.amount}` },
                                    { label: 'Plan', value: payment.isTrial ? 'Free Trial' : 'Paid' }
                                ].map((item, i) => (
                                    <div key={i}>
                                        <p className="text-[8px] uppercase tracking-widest text-starlight-gold/50 mb-1">{item.label}</p>
                                        <p className="text-sm text-white font-medium break-words capitalize">{item.value || 'N/A'}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex-1 flex flex-col h-full relative min-h-0">
                    <div className="p-6 border-b border-white/10 flex items-center justify-between bg-white/5 shrink-0">
                        <div className="flex items-center gap-4">
                            <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-full text-gray-400">
                                <ChevronLeft />
                            </button>
                            <h3 className="text-white font-bold uppercase tracking-widest text-xs">Aura Connection</h3>
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto p-8 space-y-6 scrollbar-hide bg-[url('https://www.transparenttextures.com/patterns/stardust.png')]">
                        {messages.length === 0 ? (
                            <div className="h-full flex flex-col items-center justify-center opacity-30">
                                <MessageSquare className="w-12 h-12 mb-4" />
                                <p className="text-[10px] uppercase tracking-widest">Awaiting First Message</p>
                            </div>
                        ) : (
                            messages.map((msg) => (
                                msg && (
                                    <div key={msg.id} className={`flex ${msg.sender === 'pandit' ? 'justify-end' : 'justify-start'}`}>
                                        <div className={`max-w-[85%] p-4 rounded-2xl ${msg.sender === 'pandit' ? 'bg-starlight-gold text-cosmic-black rounded-tr-none' : 'bg-white/10 text-white rounded-tl-none border border-white/5'}`}>
                                            {msg.image && (
                                                <div className="mb-2 rounded-xl overflow-hidden border border-white/10 shadow-lg">
                                                    <img src={msg.image} alt="Sent" className="max-w-full h-auto object-cover max-h-[300px]" />
                                                </div>
                                            )}
                                            {msg.text && <p className="text-sm font-medium leading-relaxed">{msg.text}</p>}
                                            <span className="text-[8px] opacity-70 block mt-1 text-right font-bold uppercase tracking-tighter">
                                                {safeFormatTime(msg.timestamp)}
                                            </span>
                                        </div>
                                    </div>
                                )
                            ))
                        )}
                        <div ref={chatEndRef} />
                    </div>

                    <form onSubmit={handleSend} className="p-6 bg-white/5 border-t border-white/10 flex gap-4 shrink-0">
                        <input
                            type="file"
                            accept="image/*"
                            ref={fileInputRef}
                            className="hidden"
                            onChange={handleImageUpload}
                        />
                        <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="p-4 rounded-2xl bg-white/5 text-gray-400 hover:text-starlight-gold border border-white/10 transition-all active:scale-95"
                        >
                            <ImageIcon className="w-6 h-6" />
                        </button>
                        <input
                            type="text"
                            value={inputText}
                            onChange={(e) => setInputText(e.target.value)}
                            placeholder="Type your reply..."
                            className="flex-1 bg-black/40 border border-white/10 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-starlight-gold/50 text-sm"
                        />
                        <button type="submit" className="bg-starlight-gold text-cosmic-black p-4 rounded-2xl hover:scale-105 transition-all shadow-lg shadow-starlight-gold/20 active:scale-95">
                            <Send className="w-6 h-6" />
                        </button>
                    </form>
                </div>
            </motion.div>
        </div>
    );
};

const Admin = () => {
    const { payments, approvePayment, rejectPayment, sendMessage } = usePayment();
    const [activeChatId, setActiveChatId] = useState(null);
    const [activeTab, setActiveTab] = useState('sessions');
    const [userSearch, setUserSearch] = useState('');
    const [users, setUsers] = useState([]);
    const [queries, setQueries] = useState([]);

    useEffect(() => {
        const unsubscribeUsers = onSnapshot(collection(db, 'users'), (snapshot) => {
            const usersData = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));
            setUsers(usersData);
        });

        const unsubscribeQueries = onSnapshot(query(collection(db, 'contact_queries'), orderBy('timestamp', 'desc')), (snapshot) => {
            const queriesData = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));
            setQueries(queriesData);
        });

        return () => {
            unsubscribeUsers();
            unsubscribeQueries();
        };
    }, []);

    const filteredUsers = users.filter(u =>
        u.name?.toLowerCase().includes(userSearch.toLowerCase()) ||
        u.phone?.includes(userSearch)
    );

    const paymentList = Object.values(payments).sort((a, b) =>
        new Date(b.timestamp) - new Date(a.timestamp)
    );

    const pendingCount = paymentList.filter(p => p.status === 'pending').length;

    const handleResetTrial = async (userPhone) => {
        try {
            await updateDoc(doc(db, 'users', userPhone), { hasFreeTrial: true });
            const trialPaymentId = Object.keys(payments).find(id => payments[id].phone === userPhone && payments[id].isTrial);
            if (trialPaymentId) {
                await deleteDoc(doc(db, 'payments', trialPaymentId));
            }
            alert(`Trial reset for ${userPhone}. They can now book a free session again.`);
        } catch (err) {
            console.error("Reset error:", err);
            alert("Failed to reset trial.");
        }
    };

    const isSessionActive = (payment) => {
        if (!payment || !payment.date || !payment.time) return true;

        try {
            const today = new Date();
            const appointmentDate = new Date(payment.date);
            const todayStr = today.toDateString();
            const appDateStr = appointmentDate.toDateString();

            // Must be today
            if (appDateStr !== todayStr) return false;

            const timeRange = payment.time; // "10:00 AM - 10:15 AM"
            const startTimeStr = timeRange.split(' - ')[0];
            const endTimeStr = timeRange.split(' - ')[1];

            const parseTime = (str) => {
                const [time, modifier] = str.split(' ');
                let [hours, minutes] = time.split(':');
                hours = parseInt(hours);
                if (modifier === 'PM' && hours !== 12) hours += 12;
                if (modifier === 'AM' && hours === 12) hours = 0;
                const d = new Date();
                d.setHours(hours, parseInt(minutes), 0, 0);
                return d;
            };

            const start = parseTime(startTimeStr);
            const end = parseTime(endTimeStr);

            // Buffer: 5 mins before
            const bufferStart = new Date(start.getTime() - 5 * 60000);

            return today >= bufferStart && today <= end;
        } catch (err) {
            return false;
        }
    };

    const handleClearAllData = async () => {
        if (!window.confirm('WARNING: This will CLEAR ALL CLOUD DATA (Sessions & Users). Continue?')) return;
        try {
            const payDocs = await getDocs(collection(db, 'payments'));
            payDocs.forEach(async (d) => await deleteDoc(d.ref));
            const userDocs = await getDocs(collection(db, 'users'));
            userDocs.forEach(async (d) => {
                if (d.id !== '9461740508') await deleteDoc(d.ref);
            });
            alert("Cloud database cleared.");
        } catch (err) {
            alert("Error clearing database.");
        }
    };

    return (
        <div className="min-h-screen py-24 px-4 max-w-6xl mx-auto">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-6">
                <div className="flex items-center gap-6">
                    <div className="w-20 h-20 rounded-full border-2 border-starlight-gold/50 p-1">
                        <div className="w-full h-full rounded-full bg-gradient-to-tr from-starlight-gold to-orange-400 flex items-center justify-center text-cosmic-black">
                            <Star className="w-10 h-10 fill-current" />
                        </div>
                    </div>
                    <div>
                        <h1 className="text-4xl font-display font-bold text-white mb-1 uppercase tracking-[0.2em] md:text-3xl text-2xl">Admin Panel</h1>
                        <p className="text-starlight-gold font-display text-[10px] tracking-[0.5em] uppercase text-xs">Production Cloud Mode</p>
                    </div>
                </div>

                <div className="flex flex-col md:flex-row gap-4 items-center">
                    <div className="flex glass-card p-1 rounded-2xl border-white/5 self-start">
                        <button
                            onClick={() => setActiveTab('sessions')}
                            className={`px-6 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all ${activeTab === 'sessions' ? 'bg-starlight-gold text-cosmic-black shadow-lg shadow-starlight-gold/20' : 'text-gray-500 hover:text-white'}`}
                        >
                            Sessions
                        </button>
                        <button
                            onClick={() => setActiveTab('queries')}
                            className={`px-6 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all ${activeTab === 'queries' ? 'bg-starlight-gold text-cosmic-black shadow-lg shadow-starlight-gold/20' : 'text-gray-500 hover:text-white'}`}
                        >
                            Queries
                        </button>
                        <button
                            onClick={() => setActiveTab('users')}
                            className={`px-6 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all ${activeTab === 'users' ? 'bg-starlight-gold text-cosmic-black shadow-lg shadow-starlight-gold/20' : 'text-gray-500 hover:text-white'}`}
                        >
                            Users
                        </button>
                    </div>

                    <div className="glass-card px-8 py-4 rounded-3xl border-starlight-gold/20 flex flex-col items-center min-w-[120px]">
                        <p className="text-[10px] text-gray-500 uppercase tracking-[0.2em] mb-1">
                            {activeTab === 'sessions' ? 'Pending' : activeTab === 'users' ? 'Users' : 'Messages'}
                        </p>
                        <p className="text-2xl font-bold text-starlight-gold">
                            {activeTab === 'sessions' ? pendingCount : activeTab === 'users' ? users.length : queries.length}
                        </p>
                    </div>
                </div>
            </div>

            <AnimatePresence mode="wait">
                {activeTab === 'sessions' ? (
                    <motion.div
                        key="sessions"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="grid gap-6"
                    >
                        {paymentList.length === 0 ? (
                            <div className="glass-card p-20 text-center rounded-3xl border-dashed border-white/10">
                                <Clock className="w-12 h-12 text-gray-600 mx-auto mb-4" />
                                <p className="text-gray-500 font-display tracking-widest uppercase text-sm">No cloud bookings yet</p>
                            </div>
                        ) : (
                            paymentList.map((payment) => (
                                <motion.div
                                    key={payment.id}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    className={`glass-card p-8 rounded-[2rem] border flex flex-col lg:flex-row justify-between items-center gap-8 transition-all duration-300 ${payment.status === 'pending' ? 'border-starlight-gold/30 bg-starlight-gold/5' : 'border-white/5 opacity-80'}`}
                                >
                                    <div className="flex flex-col md:flex-row items-center gap-8 w-full">
                                        <div className={`w-20 h-20 rounded-3xl flex flex-col items-center justify-center shrink-0 border ${payment.status === 'verified' ? 'bg-green-500/10 text-green-400 border-green-500/20' :
                                            payment.status === 'failed' ? 'bg-red-500/10 text-red-400 border-red-500/20' :
                                                'bg-starlight-gold/10 text-starlight-gold border-starlight-gold/20'
                                            }`}>
                                            <span className="text-[10px] uppercase font-bold text-gray-400 mb-1">{payment.date?.split(' ')[1]}</span>
                                            <span className="text-2xl font-bold font-display text-white">{payment.date?.split(' ')[2]}</span>
                                        </div>

                                        <div className="space-y-2 text-center md:text-left flex-1">
                                            <div className="flex items-center justify-center md:justify-start gap-4 flex-wrap">
                                                <p className="text-lg font-bold text-white font-display uppercase tracking-widest">{payment.name || 'Anonymous'}</p>
                                                <div className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${payment.status === 'verified' ? 'bg-green-500/20 text-green-400' :
                                                    payment.status === 'failed' ? 'bg-red-500/20 text-red-400' :
                                                        'bg-starlight-gold/20 text-starlight-gold'
                                                    }`}>
                                                    {payment.status}
                                                </div>
                                            </div>

                                            <p className="text-sm text-gray-400 flex items-center justify-center md:justify-start gap-6 flex-wrap">
                                                <span className="flex items-center gap-2 text-starlight-gold font-bold"><Calendar className="w-4 h-4" /> {payment.date}</span>
                                                <span className="flex items-center gap-2 text-white font-bold"><Clock className="w-4 h-4" /> {payment.time}</span>
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex gap-4 w-full lg:w-auto">
                                        {payment.status === 'pending' ? (
                                            <>
                                                <button
                                                    onClick={() => rejectPayment(payment.id)}
                                                    className="p-5 rounded-2xl bg-white/5 text-gray-500 hover:bg-red-500/10 hover:text-red-400 transition-all border border-white/5"
                                                >
                                                    <X className="w-6 h-6" />
                                                </button>
                                                <button
                                                    onClick={() => approvePayment(payment.id)}
                                                    className="flex-1 lg:flex-none py-5 px-10 rounded-2xl bg-starlight-gold text-cosmic-black font-bold hover:scale-105 transition-all flex items-center justify-center gap-3 font-display uppercase tracking-widest text-sm"
                                                >
                                                    <Check className="w-6 h-6" />
                                                    Confirm
                                                </button>
                                            </>
                                        ) : payment.status === 'verified' && (
                                            <button
                                                onClick={() => {
                                                    if (isSessionActive(payment)) {
                                                        setActiveChatId(payment.id);
                                                    } else {
                                                        alert(`This session is scheduled for ${payment.time}. Please wait for the appointed time.`);
                                                    }
                                                }}
                                                className={`flex-1 lg:flex-none py-4 px-8 rounded-2xl font-bold transition-all flex items-center justify-center gap-3 border font-display uppercase tracking-widest text-xs ${isSessionActive(payment)
                                                    ? 'bg-white/10 text-starlight-gold hover:bg-starlight-gold hover:text-cosmic-black border-starlight-gold/20'
                                                    : 'bg-white/5 text-gray-600 border-white/5 cursor-not-allowed opacity-50'}`}
                                            >
                                                <MessageSquare className="w-5 h-5" />
                                                {isSessionActive(payment) ? 'Chat' : 'Early'}
                                            </button>
                                        )}
                                    </div>
                                </motion.div>
                            ))
                        )}
                    </motion.div>
                ) : activeTab === 'queries' ? (
                    <motion.div
                        key="queries"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="space-y-6"
                    >
                        {queries.length === 0 ? (
                            <div className="glass-card p-20 text-center rounded-3xl border-dashed border-white/10">
                                <Mail className="w-12 h-12 text-gray-600 mx-auto mb-4" />
                                <p className="text-gray-500 font-display tracking-widest uppercase text-sm">No queries received yet</p>
                            </div>
                        ) : (
                            queries.map((q) => (
                                <motion.div
                                    key={q.id}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    className="glass-card p-8 rounded-[2rem] border border-white/5 bg-white/5"
                                >
                                    <div className="flex flex-col md:flex-row justify-between items-start gap-4 mb-4">
                                        <div>
                                            <h3 className="text-white font-bold font-display uppercase tracking-widest text-lg">{q.name}</h3>
                                            <p className="text-starlight-gold text-sm font-bold">{q.email}</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest">{new Date(q.timestamp).toLocaleString()}</p>
                                        </div>
                                    </div>
                                    <div className="p-6 bg-black/40 rounded-2xl border border-white/5">
                                        <p className="text-gray-300 text-sm leading-relaxed italic">"{q.message}"</p>
                                    </div>
                                    <div className="mt-4 flex justify-end">
                                        <a
                                            href={`mailto:${q.email}?subject=Reply from StarVeda&body=Hello ${q.name},`}
                                            className="px-6 py-2 bg-white/10 hover:bg-white text-starlight-gold hover:text-cosmic-black rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all"
                                        >
                                            Reply via Email
                                        </a>
                                    </div>
                                </motion.div>
                            ))
                        )}
                    </motion.div>
                ) : (
                    <motion.div
                        key="users"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="space-y-6"
                    >
                        <div className="flex justify-between items-center mb-6">
                            <div className="relative max-w-md flex-1">
                                <input
                                    type="text"
                                    value={userSearch}
                                    onChange={(e) => setUserSearch(e.target.value)}
                                    placeholder="Search cloud database..."
                                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-starlight-gold/50 text-sm"
                                />
                            </div>
                            <button
                                onClick={handleClearAllData}
                                className="ml-4 px-4 py-2 text-[10px] text-red-400 bg-red-500/5 hover:bg-red-500/10 rounded-lg uppercase tracking-widest transition-colors border border-red-500/20"
                            >
                                Clear All
                            </button>
                        </div>

                        <div className="glass-card rounded-3xl border-white/5 overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-white/5 border-b border-white/10">
                                    <tr>
                                        <th className="px-8 py-6 text-[10px] uppercase font-bold text-starlight-gold tracking-widest">User</th>
                                        <th className="px-8 py-6 text-[10px] uppercase font-bold text-starlight-gold tracking-widest">Phone</th>
                                        <th className="px-8 py-6 text-[10px] uppercase font-bold text-starlight-gold tracking-widest">Trial</th>
                                        <th className="px-8 py-6 text-[10px] uppercase font-bold text-starlight-gold tracking-widest">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5">
                                    {filteredUsers.map((u) => (
                                        <tr key={u.id} className="hover:bg-white/5 transition-colors">
                                            <td className="px-8 py-6">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-xl bg-starlight-gold/10 flex items-center justify-center text-starlight-gold">
                                                        <User className="w-5 h-5" />
                                                    </div>
                                                    <span className="text-sm font-bold text-white">{u.name}</span>
                                                </div>
                                            </td>
                                            <td className="px-8 py-6 text-sm text-gray-400">{u.phone}</td>
                                            <td className="px-8 py-6">
                                                <span className={`px-3 py-1 rounded-lg text-[9px] font-bold uppercase tracking-widest ${u.hasFreeTrial ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
                                                    {u.hasFreeTrial ? 'Available' : 'Used'}
                                                </span>
                                            </td>
                                            <td className="px-8 py-6">
                                                {!u.hasFreeTrial && (
                                                    <button
                                                        onClick={() => handleResetTrial(u.phone)}
                                                        className="text-[9px] font-bold text-starlight-gold uppercase border-b border-starlight-gold/20"
                                                    >
                                                        Reset Trial
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <AnimatePresence>
                {activeChatId && (
                    <ChatModal
                        paymentId={activeChatId}
                        onClose={() => setActiveChatId(null)}
                        sendMessage={sendMessage}
                    />
                )}
            </AnimatePresence>
        </div>
    );
};

export default Admin;
