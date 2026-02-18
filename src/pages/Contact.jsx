import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Phone, MapPin, Send } from 'lucide-react';
import { db } from '../firebase';
import { collection, addDoc } from 'firebase/firestore';

const Contact = () => {
    const [submitted, setSubmitted] = useState(false);

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        message: ''
    });

    const encode = (data) => {
        return Object.keys(data)
            .map(key => encodeURIComponent(key) + "=" + encodeURIComponent(data[key]))
            .join("&");
    }

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            // 1. Save to Firestore (Backup)
            await addDoc(collection(db, 'contact_queries'), {
                ...formData,
                timestamp: new Date().toISOString()
            });

            // 2. Submit to Netlify Forms (Email)
            await fetch("/", {
                method: "POST",
                headers: { "Content-Type": "application/x-www-form-urlencoded" },
                body: encode({ "form-name": "contact", ...formData })
            });

            setSubmitted(true);
            setFormData({ name: '', email: '', message: '' });
            setTimeout(() => setSubmitted(false), 5000);
        } catch (err) {
            console.error("Form error:", err);
            alert("Something went wrong. Please try again or email us directly.");
        }
    };

    return (
        <div className="py-20 px-4 max-w-6xl mx-auto">
            <div className="text-center mb-16">
                <h1 className="text-4xl font-display font-bold text-white mb-4">Get in Touch</h1>
                <p className="text-gray-400">Our support team is available 24/7 to assist you.</p>
            </div>

            <div className="grid md:grid-cols-2 gap-12">
                {/* Info Grid */}
                <div className="space-y-8">
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="glass-card p-6 rounded-2xl flex items-center gap-6"
                    >
                        <div className="w-12 h-12 bg-starlight-gold/20 rounded-full flex items-center justify-center text-starlight-gold">
                            <Mail className="w-6 h-6" />
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-white">Email Us</h3>
                            <p className="text-gray-400">starveda.help@gmail.com</p>
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.1 }}
                        className="glass-card p-6 rounded-2xl flex items-center gap-6"
                    >
                        <div className="w-12 h-12 bg-starlight-gold/20 rounded-full flex items-center justify-center text-starlight-gold">
                            <Phone className="w-6 h-6" />
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-white">Call Us</h3>
                            <p className="text-gray-400">+91 89495 98538</p>
                            <p className="text-gray-400">+91 94617 40508</p>
                        </div>
                    </motion.div>

                </div>

                {/* Contact Form */}
                <motion.form
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                    onSubmit={handleSubmit}
                    className="glass-card p-8 rounded-3xl border border-white/5"
                    name="contact"
                    data-netlify="true"
                >
                    <input type="hidden" name="form-name" value="contact" />
                    <div className="space-y-6">
                        <div>
                            <label className="block text-gray-400 text-sm mb-2">Your Name</label>
                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-starlight-gold/50"
                                placeholder="Your Name"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-gray-400 text-sm mb-2">Email Address</label>
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-starlight-gold/50"
                                placeholder="Your Email"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-gray-400 text-sm mb-2">Message</label>
                            <textarea
                                name="message"
                                rows="4"
                                value={formData.message}
                                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-starlight-gold/50"
                                placeholder="How can we help?"
                                required
                            ></textarea>
                        </div>

                        <button
                            type="submit"
                            className="w-full py-4 bg-starlight-gold text-cosmic-black font-bold rounded-xl hover:bg-white transition-all flex items-center justify-center gap-2"
                        >
                            {submitted ? 'Message Sent!' : (
                                <>
                                    Send Message
                                    <Send className="w-4 h-4" />
                                </>
                            )}
                        </button>
                    </div>
                </motion.form>
            </div>
        </div>
    );
};

export default Contact;
