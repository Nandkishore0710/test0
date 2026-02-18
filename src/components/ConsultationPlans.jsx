import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, Star, Phone, MessageCircle, Calendar, CalendarCheck, ChevronRight, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { usePayment } from '../context/PaymentContext';
import AuthModal from './AuthModal';

const PlanCard = ({ title, time, price, description, recommended, delay, onSelect }) => (
    <motion.div
        initial={{ opacity: 0, y: 50 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, delay }}
        className={`relative group p-8 rounded-3xl ${recommended ? 'glass-card border-starlight-gold/50 box-glow' : 'glass-card border-white/5'} hover:scale-105 transition-all duration-500`}
    >
        {recommended && (
            <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 bg-gradient-to-r from-starlight-gold to-orange-400 text-cosmic-black font-bold text-xs rounded-full uppercase tracking-wider shadow-lg">
                Most Popular
            </div>
        )}

        <div className="mb-6">
            <h3 className="text-2xl font-display font-bold text-white mb-2">{title}</h3>
            <div className="flex items-center gap-2 text-starlight-gold/80">
                <Clock className="w-4 h-4" />
                <span className="text-sm">{time} Minutes Session</span>
            </div>
        </div>

        <div className="mb-8 p-6 rounded-full border border-white/10 bg-black/20 w-32 h-32 flex items-center justify-center mx-auto group-hover:border-starlight-gold/50 transition-colors duration-500 relative">
            <div className="absolute inset-0 rounded-full border border-dashed border-white/20 animate-spin-slow"></div>
            <div className="text-center">
                <span className="text-3xl font-bold text-starlight-gold">₹{price}</span>
            </div>
        </div>

        <p className="text-gray-400 text-center mb-8 h-12 text-sm">{description}</p>

        <div className="space-y-4">
            <button
                onClick={() => onSelect({ title, price, time })}
                className={`w-full py-4 rounded-xl font-bold transition-all duration-300 font-display uppercase tracking-widest text-sm ${recommended ? 'bg-starlight-gold text-cosmic-black hover:bg-white shadow-lg shadow-starlight-gold/20' : 'bg-white/10 text-white hover:bg-white/20'}`}
            >
                Book Appointment
            </button>
            <div className="flex justify-center gap-6 text-gray-400 text-[10px] uppercase font-bold tracking-widest pt-2">
                <button
                    onClick={() => onSelect({ title, price, time })}
                    className="flex items-center gap-2 hover:text-starlight-gold transition-colors group/icon"
                >
                    <MessageCircle className="w-3.5 h-3.5 group-hover/icon:scale-110 transition-transform" /> Chat Available
                </button>
            </div>
        </div>
    </motion.div>
);

const ConsultationPlans = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const { payments, startNewBooking } = usePayment();
    const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

    const [selectedPlan, setSelectedPlan] = useState(null);
    const [selectedDate, setSelectedDate] = useState(null);
    const [selectedTime, setSelectedTime] = useState(null);
    const [userDetails, setUserDetails] = useState({
        name: user?.name || '',
        dob: '',
        tob: '',
        pob: '',
        gender: 'male'
    });

    useEffect(() => {
        if (user) {
            setUserDetails({
                name: user.name || '',
                dob: user.dob || '',
                tob: user.tob || '',
                pob: user.pob || '',
                gender: user.gender || 'male'
            });
        }
    }, [user]);

    const dates = Array.from({ length: 30 }, (_, i) => {
        const d = new Date();
        d.setDate(d.getDate() + i);
        return {
            full: d.toDateString(),
            day: d.toLocaleDateString('en-US', { weekday: 'short' }),
            date: d.getDate(),
            month: d.toLocaleDateString('en-US', { month: 'short' })
        };
    });

    const generateSlots = (startHour, endHour) => {
        const slots = [];
        const duration = selectedPlan ? parseInt(selectedPlan.time) : 15;

        for (let hour = startHour; hour < endHour; hour++) {
            for (let min = 0; min < 60; min += duration) {
                const startH = hour % 12 || 12;
                const startAMPM = hour < 12 ? 'AM' : 'PM';
                const startTime = `${startH.toString().padStart(2, '0')}:${min.toString().padStart(2, '0')} ${startAMPM}`;

                const endTotalMin = hour * 60 + min + duration;
                const endHourVal = Math.floor(endTotalMin / 60);
                const endMinVal = endTotalMin % 60;
                const endH = endHourVal % 12 || 12;
                const endAMPM = endHourVal < 12 ? 'AM' : 'PM';
                const endTime = `${endH.toString().padStart(2, '0')}:${endMinVal.toString().padStart(2, '0')} ${endAMPM}`;

                slots.push(`${startTime} - ${endTime}`);
            }
        }
        return slots;
    };

    const timeSlots = {
        morning: generateSlots(9, 12),
        afternoon: generateSlots(12, 17),
        evening: generateSlots(17, 21)
    };

    const isSlotPast = (slotRange) => {
        const isToday = selectedDate?.full === new Date().toDateString();
        if (!isToday) return false;

        const startTimeStr = slotRange.split(' - ')[0];
        const [time, modifier] = startTimeStr.split(' ');
        let [hours, minutes] = time.split(':');
        hours = parseInt(hours);
        if (modifier === 'PM' && hours !== 12) hours += 12;
        if (modifier === 'AM' && hours === 12) hours = 0;

        const slotTime = new Date();
        slotTime.setHours(hours, parseInt(minutes), 0, 0);
        return slotTime < new Date();
    };

    const isSlotBooked = (slotRange) => {
        if (!selectedDate) return false;
        return Object.values(payments).some(p =>
            p.date === selectedDate.full &&
            p.time === slotRange &&
            (p.status === 'verified' || p.status === 'pending')
        );
    };

    const handleConfirm = () => {
        if (!user) {
            setIsAuthModalOpen(true);
            return;
        }
        if (!selectedDate || !selectedTime) return;

        // Reset payment context before new booking to prevent stale redirects
        startNewBooking();

        const params = new URLSearchParams({
            plan: selectedPlan.price,
            date: selectedDate.full,
            time: selectedTime,
            ...userDetails,
            phone: user.phone
        });
        navigate(`/payment?${params.toString()}`);
    };

    return (
        <section id="plans" className="py-20 px-4">
            <div className="max-w-7xl mx-auto">
                <div className="text-center mb-16">
                    <motion.h2
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="text-4xl md:text-5xl font-display font-bold text-white mb-4 uppercase tracking-[0.2em]"
                    >
                        Secure Your Session
                    </motion.h2>
                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.2 }}
                        className="text-gray-400 max-w-xl mx-auto uppercase tracking-widest text-[10px]"
                    >
                        Direct Consultation with Dr. shashank sultaniya. Choose your preferred slot.
                    </motion.p>
                </div>

                <div className={`grid gap-8 max-w-4xl mx-auto ${user?.hasFreeTrial ? 'md:grid-cols-1 max-w-sm' : 'md:grid-cols-2'}`}>
                    {user?.hasFreeTrial ? (
                        <PlanCard
                            title="First Glimpse"
                            time="7"
                            price="0"
                            description="Complimentary first session for new souls joining the path. One-time use."
                            delay={0.1}
                            onSelect={setSelectedPlan}
                            recommended={true}
                        />
                    ) : (
                        <>
                            <PlanCard
                                title="Astral Glimpse"
                                time="15"
                                price="500"
                                description="Quick guidance on specific questions or daily horoscope clarity."
                                delay={0.2}
                                onSelect={setSelectedPlan}
                            />
                            <PlanCard
                                title="Cosmic Deep Dive"
                                time="30"
                                price="1000"
                                description="Comprehensive birth chart analysis and detailed future predictions."
                                recommended={true}
                                delay={0.4}
                                onSelect={setSelectedPlan}
                            />
                        </>
                    )}
                </div>
            </div>

            {/* Appointment Modal */}
            <AnimatePresence>
                {selectedPlan && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setSelectedPlan(null)}
                            className="absolute inset-0 bg-black/80 backdrop-blur-xl"
                        />

                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            className="relative w-full max-w-2xl glass-card rounded-[2.5rem] border-starlight-gold/20 p-8 flex flex-col max-h-[90vh] overflow-hidden shadow-2xl"
                        >
                            <button
                                onClick={() => setSelectedPlan(null)}
                                className="absolute top-6 right-6 p-2 text-gray-500 hover:text-white hover:bg-white/5 rounded-full transition-all"
                            >
                                <X className="w-6 h-6" />
                            </button>

                            <div className="mb-6 flex items-center gap-6 shrink-0">
                                <div className="w-16 h-16 rounded-2xl bg-starlight-gold/10 flex items-center justify-center text-starlight-gold">
                                    <CalendarCheck className="w-8 h-8" />
                                </div>
                                <div>
                                    <h3 className="text-2xl font-display font-bold text-white uppercase tracking-widest leading-tight">Pick a Slot</h3>
                                    <p className="text-gray-400 text-[10px] uppercase tracking-widest">Session: {selectedPlan.title} (₹{selectedPlan.price})</p>
                                </div>
                            </div>

                            <div className="space-y-6 overflow-y-auto pr-2 scrollbar-hide">
                                {/* Date Selector */}
                                <div className="shrink-0">
                                    <h4 className="text-[10px] uppercase font-bold text-starlight-gold tracking-[0.3em] mb-4">Choose Date</h4>
                                    <div className="flex gap-3 overflow-x-auto pb-4 scrollbar-hide">
                                        {dates.map((d, i) => (
                                            <button
                                                key={i}
                                                onClick={() => setSelectedDate(d)}
                                                className={`min-w-[64px] h-20 rounded-2xl border transition-all flex flex-col items-center justify-center ${selectedDate?.full === d.full ? 'bg-starlight-gold border-starlight-gold text-cosmic-black shadow-lg shadow-starlight-gold/30' : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10'}`}
                                            >
                                                <span className="text-[10px] font-bold uppercase">{d.day}</span>
                                                <span className="text-xl font-bold font-display">{d.date}</span>
                                                <span className="text-[8px] uppercase tracking-tighter opacity-70">{d.month}</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Time Slot Selector */}
                                <div>
                                    {Object.entries(timeSlots).map(([group, slots]) => {
                                        const availableSlots = slots.filter(s => !isSlotPast(s));
                                        if (availableSlots.length === 0) return null;

                                        return (
                                            <div key={group} className="mb-6 last:mb-0">
                                                <h4 className="text-[10px] uppercase font-bold text-starlight-gold tracking-[0.3em] mb-4 flex items-center gap-2">
                                                    <div className="w-1 h-1 rounded-full bg-starlight-gold"></div>
                                                    {group}
                                                </h4>
                                                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                                                    {availableSlots.map((s, i) => {
                                                        const booked = isSlotBooked(s);
                                                        return (
                                                            <button
                                                                key={i}
                                                                disabled={booked}
                                                                type="button"
                                                                onClick={() => setSelectedTime(s)}
                                                                className={`py-3 px-2 rounded-xl border text-[8px] font-bold transition-all relative overflow-hidden ${selectedTime === s ? 'bg-starlight-gold border-starlight-gold text-cosmic-black shadow-lg shadow-starlight-gold/30' : booked ? 'bg-red-500/10 border-red-500/10 text-red-400/50 cursor-not-allowed opacity-50' : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10'}`}
                                                            >
                                                                {s}
                                                                {booked && (
                                                                    <span className="absolute top-1 right-2 text-[6px] uppercase tracking-tighter text-red-400/80">Booked</span>
                                                                )}
                                                            </button>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>

                                {/* User Details Form */}
                                <div className="pt-6 border-t border-white/5 space-y-4 shrink-0">
                                    <h4 className="text-[10px] uppercase font-bold text-starlight-gold tracking-[0.3em] mb-4">Your Details (For Kundali)</h4>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <input
                                            type="text"
                                            placeholder="Full Name"
                                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-starlight-gold/50 text-xs md:col-span-2"
                                            value={userDetails.name}
                                            onChange={(e) => setUserDetails({ ...userDetails, name: e.target.value })}
                                            required
                                        />
                                        <div className="flex flex-col">
                                            <label className="text-[8px] text-gray-500 uppercase mb-1 ml-1">Date of Birth</label>
                                            <input
                                                type="date"
                                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-starlight-gold/50 text-xs"
                                                value={userDetails.dob}
                                                onChange={(e) => setUserDetails({ ...userDetails, dob: e.target.value })}
                                                required
                                            />
                                        </div>
                                        <div className="flex flex-col">
                                            <label className="text-[8px] text-gray-500 uppercase mb-1 ml-1">Time of Birth</label>
                                            <input
                                                type="time"
                                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-starlight-gold/50 text-xs"
                                                value={userDetails.tob}
                                                onChange={(e) => setUserDetails({ ...userDetails, tob: e.target.value })}
                                                required
                                            />
                                        </div>
                                        <input
                                            type="text"
                                            placeholder="Place of Birth"
                                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-starlight-gold/50 text-xs md:col-span-2"
                                            value={userDetails.pob}
                                            onChange={(e) => setUserDetails({ ...userDetails, pob: e.target.value })}
                                            required
                                        />
                                        <div className="flex gap-4 md:col-span-2">
                                            {['male', 'female', 'other'].map((g) => (
                                                <button
                                                    key={g}
                                                    type="button"
                                                    onClick={() => setUserDetails({ ...userDetails, gender: g })}
                                                    className={`flex-1 py-2 rounded-xl border text-[10px] uppercase font-bold transition-all ${userDetails.gender === g ? 'bg-starlight-gold border-starlight-gold text-cosmic-black' : 'bg-white/5 border-white/10 text-gray-400'}`}
                                                >
                                                    {g}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-8 shrink-0">
                                <button
                                    onClick={handleConfirm}
                                    disabled={!selectedDate || !selectedTime}
                                    className="w-full py-5 bg-gradient-to-r from-starlight-gold to-orange-400 text-cosmic-black font-bold rounded-2xl hover:scale-[1.02] transition-all flex items-center justify-center gap-3 shadow-xl disabled:opacity-50 disabled:grayscale disabled:cursor-not-allowed font-display uppercase tracking-widest"
                                >
                                    Proceed to Payment
                                    <ChevronRight className="w-5 h-5" />
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            <AuthModal
                isOpen={isAuthModalOpen}
                onClose={() => setIsAuthModalOpen(false)}
            />
        </section>
    );
};

export default ConsultationPlans;
