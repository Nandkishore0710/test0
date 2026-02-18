import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Sparkles, ArrowRight, Moon } from 'lucide-react';

const Hero = () => {
    return (
        <section className="relative flex flex-col items-center text-center py-20 md:py-32 overflow-hidden">

            {/* Decorative Elements */}
            <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 100, repeat: Infinity, ease: "linear" }}
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] border border-white/5 rounded-full -z-10"
            />
            <motion.div
                animate={{ rotate: -360 }}
                transition={{ duration: 150, repeat: Infinity, ease: "linear" }}
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] border border-white/5 rounded-full -z-10"
            />

            <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
                className="mb-6 inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card text-starlight-gold text-sm font-medium"
            >
                <Sparkles className="w-4 h-4" />
                <span>Discover Your Cosmic Path</span>
            </motion.div>

            <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                className="text-5xl md:text-7xl font-display font-bold text-transparent bg-clip-text bg-gradient-to-r from-white via-starlight-gold to-white mb-6 leading-tight text-glow"
            >
                Unlock the Secrets <br /> Written in the Stars
            </motion.h1>

            <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.4 }}
                className="text-lg md:text-xl text-gray-300 max-w-2xl mb-10"
            >
                Connect with certified experts for personalized spiritual sessions.
                Detailed horoscope readings, kundli matching, and celestial guidance.
            </motion.p>

            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8, delay: 0.6 }}
                className="flex flex-col sm:flex-row gap-4"
            >
                <Link
                    to="/about"
                    className="px-8 py-4 glass-card text-white font-bold rounded-full hover:bg-white/10 hover:scale-105 transition-all duration-300 border border-starlight-gold/30 flex items-center gap-2"
                >
                    Explore Features
                    <ArrowRight className="w-5 h-5" />
                </Link>
            </motion.div>
        </section>
    );
};

export default Hero;
