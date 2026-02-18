import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import Payment from './pages/Payment';
import Consultations from './pages/Consultations';
import About from './pages/About';
import Contact from './pages/Contact';
import Admin from './pages/Admin';
import AdminGuard from './components/AdminGuard';
import { PaymentProvider } from './context/PaymentContext';
import { AuthProvider } from './context/AuthContext';

function App() {
    return (
        <AuthProvider>
            <PaymentProvider>
                <Router>
                    <Layout>
                        <Routes>
                            <Route path="/" element={<Home />} />
                            <Route path="/payment" element={<Payment />} />
                            <Route path="/consultations" element={<Consultations />} />
                            <Route path="/about" element={<About />} />
                            <Route path="/contact" element={<Contact />} />
                            <Route path="/admin" element={
                                <AdminGuard>
                                    <Admin />
                                </AdminGuard>
                            } />
                        </Routes>
                    </Layout>
                </Router>
            </PaymentProvider>
        </AuthProvider>
    );
}

export default App;
