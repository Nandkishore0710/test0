import React, { createContext, useContext, useState, useEffect } from 'react';
import { db } from '../firebase';
import { doc, getDoc, setDoc, updateDoc, collection, query, where, getDocs, onSnapshot } from 'firebase/firestore';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(() => {
        try {
            const saved = localStorage.getItem('astro_user');
            return saved ? JSON.parse(saved) : null;
        } catch (e) {
            console.error('Failed to parse user from localStorage', e);
            localStorage.removeItem('astro_user');
            return null;
        }
    });

    useEffect(() => {
        if (user) {
            localStorage.setItem('astro_user', JSON.stringify(user));
        } else {
            localStorage.removeItem('astro_user');
        }
    }, [user]);

    // REAL-TIME USER SYNC
    useEffect(() => {
        if (!user?.phone || !db) {
            console.log('[AUTH] Sync skipped: No phone or DB connection');
            return;
        }

        try {
            const unsubscribe = onSnapshot(doc(db, 'users', user.phone), (snapshot) => {
                if (snapshot.exists()) {
                    const data = snapshot.data();
                    setUser(prev => {
                        // Only update if data actually changed to avoid unnecessary re-renders
                        if (JSON.stringify(prev) === JSON.stringify({ ...prev, ...data })) return prev;
                        return { ...prev, ...data };
                    });
                }
            }, (err) => {
                console.error('[AUTH] User Sync Subscribe Error:', err);
            });
            return () => unsubscribe();
        } catch (err) {
            console.error('[AUTH] User Sync Setup Crash:', err);
        }
    }, [user?.phone]);

    const [pendingOtp, setPendingOtp] = useState(null);
    const [pendingPhone, setPendingPhone] = useState(null);

    const requestOtp = async (phone, mode = 'login') => {
        const otp = Math.floor(1000 + Math.random() * 9000).toString();
        const apiKey = 'a7d3df75-aa0c-4b53-a282-9929374b4279';
        const deviceId = '697b2880c9e4e44047b81ccf';

        // SAFETY CHECK: Verify Firebase Config
        if (!import.meta.env.VITE_FIREBASE_API_KEY) {
            console.error('[AUTH] MISSING FIREBASE KEYS! Configuration is missing in environment variables.');
            return { success: false, error: 'Database configuration missing. Please check Netlify settings.' };
        }

        // Check if user exists in Firestore
        let userExists = false;
        try {
            const userDoc = await getDoc(doc(db, 'users', phone));
            userExists = userDoc.exists();
        } catch (err) {
            console.error('[AUTH] Firestore Connection Error:', err);
            // If it's the admin, we allow them to proceed to try sending SMS even if DB check fails
            if (phone !== '9461740508') {
                return { success: false, error: 'Cloud Connection Failed. Check your internet or configuration.' };
            }
        }

        const isAdmin = phone === '9461740508';

        if (mode === 'login' && !userExists && !isAdmin) {
            return { success: false, error: 'User not registered. Please create an account.' };
        }

        if (mode === 'register' && userExists) {
            return { success: false, error: 'Phone number already registered. Please login.' };
        }

        try {
            const response = await fetch(`https://api.textbee.dev/api/v1/gateway/devices/${deviceId}/send-sms`, {
                method: 'POST',
                headers: {
                    'x-api-key': apiKey,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    recipients: [phone],
                    message: `Your StarVeda OTP is ${otp}. Valid for 5 mins.`
                })
            });

            if (!response.ok) throw new Error('SMS Gateway Response Failed');

            setPendingOtp(otp);
            setPendingPhone(phone);
            return { success: true };
        } catch (error) {
            console.error('[SMS ERROR]', error);
            // In case of gateway failure, we no longer show a fallback/alert OTP to the user for security.
            return { success: false, error: 'SMS service is currently busy. Please try again in 2 minutes.' };
        }
    };

    const login = async (phone) => {
        console.log('[AUTH] Attempting login for:', phone);
        if (phone === '9461740508') {
            const adminUser = {
                phone: '9461740508',
                name: 'Dr. Shashank Sultaniya',
                role: 'admin',
                id: 'admin-001'
            };
            setUser(adminUser);
            // Sync Admin to Firestore
            await setDoc(doc(db, 'users', phone), adminUser, { merge: true });
            return { success: true };
        }

        try {
            const userDoc = await getDoc(doc(db, 'users', phone));
            if (userDoc.exists()) {
                console.log('[AUTH] User found in Firestore');
                setUser(userDoc.data());
                return { success: true };
            }
            console.log('[AUTH] User NOT found in Firestore');
            return { success: false, error: 'User not found. Please register.' };
        } catch (err) {
            console.error('[AUTH] Firestore Get Error:', err);
            return { success: false, error: 'Database connection failed.' };
        }
    };

    const _register = async (userData) => {
        console.log('[AUTH] Registering user:', userData.phone);
        try {
            const userDoc = await getDoc(doc(db, 'users', userData.phone));
            if (userDoc.exists()) {
                console.log('[AUTH] Phone number already registered');
                return { success: false, error: 'Phone number already registered.' };
            }

            const newUser = {
                ...userData,
                id: Date.now().toString(),
                hasFreeTrial: true,
                role: 'user',
                createdAt: new Date().toISOString()
            };

            await setDoc(doc(db, 'users', userData.phone), newUser);
            console.log('[AUTH] User saved to Firestore successfully');
            setUser(newUser);
            return { success: true };
        } catch (err) {
            console.error('[AUTH] Firestore Save Error:', err);
            return { success: false, error: 'Failed to save user to cloud.' };
        }
    };

    const useFreeTrial = async () => {
        if (!user) return;
        const updatedUser = { ...user, hasFreeTrial: false };
        setUser(updatedUser);
        await updateDoc(doc(db, 'users', user.phone), { hasFreeTrial: false });
    };

    const verifyOtp = async (otp, userData = null) => {
        if (otp === pendingOtp) {
            let result;
            if (userData) {
                result = await _register({ ...userData, phone: pendingPhone });
            } else {
                result = await login(pendingPhone);
            }
            if (result.success) {
                setPendingOtp(null);
                setPendingPhone(null);
            }
            return result;
        }
        return { success: false, error: 'Invalid OTP code.' };
    };

    const logout = () => {
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, requestOtp, verifyOtp, login, logout, useFreeTrial }}>
            {children}
        </AuthContext.Provider>
    );
};
