import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { db } from '../firebase';
import { doc, setDoc, updateDoc, onSnapshot, collection, query, orderBy, getDocs, deleteDoc } from 'firebase/firestore';

const PaymentContext = createContext();

export const usePayment = () => useContext(PaymentContext);

export const PaymentProvider = ({ children }) => {
    const auth = useAuth() || {};
    const { user, useFreeTrial } = auth;
    const [payments, setPayments] = useState({});
    const [currentPaymentId, setCurrentPaymentId] = useState(() => {
        if (!user) return null;
        return localStorage.getItem(`astro_current_payment_id_${user.phone}`);
    });
    const [paymentStatus, setPaymentStatus] = useState('idle');

    // Subscribe to ALL payments (Admin needs this, Users only see their specific ones)
    useEffect(() => {
        // SAFETY: Only subscribe if keys and DB exist
        if (!import.meta.env.VITE_FIREBASE_API_KEY || !db) {
            console.log('[PAYMENT] Subscription skipped: Missing Key or DB');
            return;
        }

        try {
            const q = query(collection(db, 'payments'), orderBy('timestamp', 'desc'));
            const unsubscribe = onSnapshot(q, (snapshot) => {
                const paymentsData = {};
                snapshot.forEach((doc) => {
                    paymentsData[doc.id] = doc.data();
                });
                setPayments(paymentsData);
            }, (err) => {
                console.error('[PAYMENT] Firestore Subscription Error:', err);
            });

            return () => unsubscribe();
        } catch (err) {
            console.error('[PAYMENT] Firestore Init Error:', err);
        }
    }, [user]);

    // Sync current payment status for the user
    useEffect(() => {
        if (user && currentPaymentId) {
            localStorage.setItem(`astro_current_payment_id_${user.phone}`, currentPaymentId);
            const current = payments[currentPaymentId];
            if (current) setPaymentStatus(current.status);
        } else if (user) {
            localStorage.removeItem(`astro_current_payment_id_${user.phone}`);
            setPaymentStatus('idle');
        }
    }, [currentPaymentId, payments, user]);

    const verifyPayment = async (details) => {
        setPaymentStatus('pending');
        const paymentId = details.utr;
        setCurrentPaymentId(paymentId);

        const newPayment = {
            ...details,
            id: paymentId,
            status: details.amount === '0' ? 'verified' : 'pending',
            isTrial: details.amount === '0',
            messages: [],
            sessionStartTime: details.amount === '0' ? new Date().toISOString() : null,
            timestamp: new Date().toISOString(),
            phone: user?.phone || details.phone
        };

        try {
            if (details.amount === '0') {
                await useFreeTrial();
            }
            await setDoc(doc(db, 'payments', paymentId), newPayment);
        } catch (err) {
            console.error('[PAYMENT] Save Error:', err);
            alert('Cloud connection failed. Payment submitted locally, but cloud sync might be delayed.');
        }
    };

    const approvePayment = async (id) => {
        const p = payments[id];
        if (!p) return;

        try {
            await updateDoc(doc(db, 'payments', id), {
                status: 'verified',
                sessionStartTime: p.sessionStartTime || new Date().toISOString()
            });
        } catch (err) {
            console.error('[PAYMENT] Approval Error:', err);
        }
    };

    const sendMessage = async (paymentId, text, sender, image = null) => {
        if (!paymentId || !payments[paymentId]) return;

        const newMessage = {
            id: Date.now(),
            text,
            image,
            sender,
            timestamp: new Date().toISOString()
        };

        try {
            const updatedMessages = [...(payments[paymentId].messages || []), newMessage];
            await updateDoc(doc(db, 'payments', paymentId), {
                messages: updatedMessages
            });
        } catch (err) {
            console.error('[PAYMENT] Message Send Error:', err);
        }
    };

    const rejectPayment = async (id) => {
        try {
            await updateDoc(doc(db, 'payments', id), { status: 'failed' });
        } catch (err) {
            console.error('[PAYMENT] Reject Error:', err);
        }
    };

    const resetPayment = () => {
        setPaymentStatus('idle');
        setCurrentPaymentId(null);
    };

    const startNewBooking = () => {
        setPaymentStatus('idle');
        setCurrentPaymentId(null);
        if (user) {
            localStorage.removeItem(`astro_current_payment_id_${user.phone}`);
        }
    };

    return (
        <PaymentContext.Provider value={{
            payments,
            paymentStatus,
            currentPaymentId,
            verifyPayment,
            approvePayment,
            rejectPayment,
            resetPayment,
            startNewBooking,
            sendMessage,
            setCurrentPaymentId
        }}>
            {children}
        </PaymentContext.Provider>
    );
};
