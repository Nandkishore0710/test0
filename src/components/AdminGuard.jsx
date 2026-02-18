import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// LIST OF ADMIN PHONE NUMBERS
const ADMIN_PHONES = [
    '9461740508' // Principal Admin (Dr. shashank sultaniya)
];

const AdminGuard = ({ children }) => {
    const { user } = useAuth();

    if (!user) {
        // Not logged in, redirect to home (or show auth modal)
        return <Navigate to="/" replace />;
    }

    const isAdmin = ADMIN_PHONES.includes(user.phone);

    if (!isAdmin) {
        // Logged in but not an admin, redirect to home
        return <Navigate to="/" replace />;
    }

    return children;
};

export default AdminGuard;
