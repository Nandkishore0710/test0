import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, Smartphone, AlertCircle, Loader2, ArrowLeft, Star } from 'lucide-react';
import paymentQr from '../assets/payment_new_qr.png';
import { usePayment } from '../context/PaymentContext';

const Payment = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const planPrice = searchParams.get('plan') || '500';
    const appointmentDate = searchParams.get('date');
    const appointmentTime = searchParams.get('time');

    const { verifyPayment, paymentStatus } = usePayment();

    const [step, setStep] = useState(1); // 1: QR, 2: Verification Form
    const [utr, setUtr] = useState('');
    const [app, setApp] = useState('paytm');

    useEffect(() => {
        if (paymentStatus === 'verified') {
            const timer = setTimeout(() => navigate('/consultations'), 2000);
            return () => clearTimeout(timer);
        }
    }, [paymentStatus, navigate]);

    const handleSubmit = async (e) => {
        if (e) e.preventDefault();

        const generatedUtr = planPrice === '0' ? `FREE-${Date.now()}` : utr;
        if (!generatedUtr && planPrice !== '0') return;

        const userDetails = {
            name: searchParams.get('name'),
            email: searchParams.get('email'),
            dob: searchParams.get('dob'),
            tob: searchParams.get('tob'),
            pob: searchParams.get('pob'),
            gender: searchParams.get('gender')
        };

        if (planPrice === '0') {
            setUtr(generatedUtr);
        }

        await verifyPayment({
            utr: generatedUtr,
            app: planPrice === '0' ? 'free' : app,
            amount: planPrice,
            date: appointmentDate,
            time: appointmentTime,
            ...userDetails
        });
    };

    return (
        <div className="min-h-[80vh] flex items-center justify-center py-20 px-4">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="glass-card w-full max-w-md rounded-3xl overflow-hidden border border-starlight-gold/20 shadow-2xl relative"
            >
                {/* Header */}
                <div className="bg-white/5 p-6 border-b border-white/10 flex items-center gap-4">
                    <button onClick={() => navigate(-1)} className="text-gray-400 hover:text-white">
                        <ArrowLeft className="w-5 h-5" />
                    </button>
                    <h1 className="text-xl font-display font-bold text-white uppercase tracking-widest">Complete Payment</h1>
                </div>

                <div className="p-8">
                    <AnimatePresence mode="wait">
                        {paymentStatus === 'verified' && (
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="text-center py-10"
                            >
                                <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6 text-green-400">
                                    <CheckCircle className="w-10 h-10" />
                                </div>
                                <h2 className="text-2xl font-bold text-white mb-2 font-display">Verification Successful!</h2>
                                <p className="text-gray-400">The planets align in your favor.</p>
                                <p className="text-sm text-starlight-gold mt-4 font-display tracking-widest uppercase">Redirecting...</p>
                            </motion.div>
                        )}

                        {paymentStatus === 'failed' && (
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="text-center py-10"
                            >
                                <div className="w-20 h-20 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-6 text-red-400">
                                    <AlertCircle className="w-10 h-10" />
                                </div>
                                <h2 className="text-2xl font-bold text-white mb-2 font-display">Verification Failed</h2>
                                <p className="text-gray-400">Unable to confirm transaction ID.</p>
                                <button
                                    onClick={() => window.location.reload()}
                                    className="mt-6 px-8 py-2 bg-white/10 rounded-full hover:bg-white/20 transition-colors uppercase text-sm font-bold tracking-widest"
                                >
                                    Try Again
                                </button>
                            </motion.div>
                        )}

                        {paymentStatus === 'pending' && (
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="text-center py-10"
                            >
                                <div className="w-20 h-20 bg-starlight-gold/10 rounded-full flex items-center justify-center mx-auto mb-6 text-starlight-gold relative">
                                    <Loader2 className="w-10 h-10 animate-spin" />
                                    <div className="absolute inset-0 rounded-full border-2 border-starlight-gold/20 border-t-starlight-gold animate-spin-slow"></div>
                                </div>
                                <h2 className="text-2xl font-bold text-white mb-2 font-display uppercase tracking-widest text-sm">Waiting for Merchant</h2>
                                <p className="text-gray-400 text-sm px-6">We are matching your UTR <span className="text-starlight-gold font-mono">{utr}</span> with our bank statements. Please wait...</p>
                                <div className="mt-8 p-4 bg-white/5 rounded-2xl border border-white/5 flex items-start gap-3 text-left">
                                    <AlertCircle className="w-5 h-5 text-starlight-gold shrink-0 mt-0.5" />
                                    <p className="text-[10px] text-gray-500 leading-relaxed uppercase tracking-widest">Do not close this window. Your access will be granted automatically once verified.</p>
                                </div>
                            </motion.div>
                        )}

                        {paymentStatus === 'idle' && (
                            <>
                                {planPrice === '0' ? (
                                    <motion.div
                                        key="free-trial"
                                        initial={{ opacity: 0, scale: 0.9 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        className="text-center py-6"
                                    >
                                        <div className="w-20 h-20 bg-starlight-gold/10 rounded-full flex items-center justify-center mx-auto mb-6 text-starlight-gold scale-125">
                                            <Star className="w-10 h-10 fill-current" />
                                        </div>
                                        <h3 className="text-2xl font-display font-bold text-white mb-2 uppercase tracking-widest">Divine Gift</h3>
                                        <p className="text-gray-400 text-sm mb-8 px-4">Your first 7 minutes on the path are complimentary. The cosmos welcomes you.</p>

                                        <button
                                            onClick={() => handleSubmit()}
                                            disabled={paymentStatus !== 'idle'}
                                            className="w-full py-5 bg-gradient-to-r from-starlight-gold to-orange-400 text-cosmic-black font-bold rounded-2xl hover:scale-105 transition-all shadow-xl shadow-starlight-gold/20 font-display uppercase tracking-widest"
                                        >
                                            {paymentStatus === 'idle' ? 'Claim Free Session' : 'Processing...'}
                                        </button>
                                    </motion.div>
                                ) : (
                                    <>
                                        {step === 1 ? (
                                            <motion.div
                                                key="step1"
                                                initial={{ opacity: 0, x: -20 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                exit={{ opacity: 0, x: 20 }}
                                            >
                                                <div className="text-center mb-8">
                                                    <p className="text-gray-400 text-sm mb-1 font-display tracking-widest uppercase">Amount to Pay</p>
                                                    <div className="text-4xl font-bold text-starlight-gold font-display tracking-wider">₹{planPrice}</div>
                                                </div>

                                                {/* QR Display */}
                                                <div className="relative w-full aspect-auto mx-auto mb-8 p-1 bg-white/5 rounded-2xl overflow-hidden border border-white/10 shadow-inner group">
                                                    <img
                                                        src={paymentQr}
                                                        alt="Payment QR"
                                                        className="w-full h-full object-cover rounded-xl transition-transform duration-700 group-hover:scale-110"
                                                    />
                                                    <div className="absolute inset-0 bg-gradient-to-t from-cosmic-black/60 to-transparent flex flex-col justify-end p-6">
                                                        <p className="text-[10px] text-gray-300 font-display tracking-[0.2em] uppercase text-center">Scan with any UPI App</p>
                                                    </div>
                                                </div>

                                                <div className="flex justify-center flex-col items-center gap-4 mb-8 text-center bg-white/5 py-4 rounded-xl border border-white/5">
                                                    <p className="text-sm text-starlight-gold font-display tracking-widest font-bold uppercase">Dr. Shashank Sultaniya</p>
                                                    <p className="text-[10px] text-gray-400 tracking-wider">8949598538@ybl</p>
                                                </div>

                                                <button
                                                    onClick={() => setStep(2)}
                                                    className="w-full py-4 bg-starlight-gold text-cosmic-black font-bold rounded-xl hover:scale-105 transition-all shadow-[0_0_20px_rgba(244,208,63,0.3)] font-display uppercase tracking-widest"
                                                >
                                                    I Have Paid
                                                </button>
                                            </motion.div>
                                        ) : (
                                            <motion.div
                                                key="step2"
                                                initial={{ opacity: 0, x: 20 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                exit={{ opacity: 0, x: -20 }}
                                            >
                                                <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2 font-display uppercase tracking-widest text-sm">
                                                    <Smartphone className="w-5 h-5 text-starlight-gold" />
                                                    Verify Transaction
                                                </h3>

                                                <form onSubmit={handleSubmit} className="space-y-4">
                                                    <div>
                                                        <label className="block text-gray-400 text-[10px] uppercase font-bold tracking-widest mb-2">Select App Used</label>
                                                        <div className="grid grid-cols-3 gap-2">
                                                            {['gpay', 'phonepe', 'paytm'].map((type) => (
                                                                <button
                                                                    key={type}
                                                                    type="button"
                                                                    onClick={() => setApp(type)}
                                                                    className={`py-2 px-3 rounded-lg text-xs font-bold transition-colors capitalize ${app === type ? 'bg-starlight-gold text-cosmic-black' : 'bg-white/5 text-gray-400 hover:bg-white/10'}`}
                                                                >
                                                                    {type}
                                                                </button>
                                                            ))}
                                                        </div>
                                                    </div>

                                                    <div>
                                                        <label className="block text-gray-400 text-[10px] uppercase font-bold tracking-widest mb-2">UPI Reference Number (UTR)</label>
                                                        <input
                                                            type="text"
                                                            required
                                                            value={utr}
                                                            onChange={(e) => setUtr(e.target.value)}
                                                            placeholder="12 Digit Transaction ID"
                                                            className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-starlight-gold/50 placeholder-gray-600 font-mono text-center tracking-[0.2em]"
                                                        />
                                                    </div>

                                                    <button
                                                        type="submit"
                                                        className="w-full py-4 mt-6 bg-gradient-to-r from-starlight-gold to-orange-400 text-cosmic-black font-bold rounded-xl hover:shadow-[0_0_20px_rgba(244,208,63,0.3)] transition-all flex items-center justify-center gap-2 font-display uppercase tracking-widest text-sm"
                                                    >
                                                        Submit for Verification
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() => setStep(1)}
                                                        className="w-full py-2 text-[10px] text-gray-500 hover:text-white transition-colors uppercase tracking-[0.2em]"
                                                    >
                                                        Back to QR Code
                                                    </button>
                                                </form>
                                            </motion.div>
                                        )}
                                    </>
                                )}
                            </>
                        )}
                    </AnimatePresence>
                </div>
            </motion.div>
        </div>
    );
};

export default Payment;
