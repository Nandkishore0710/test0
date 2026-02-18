import React from 'react';
import { motion } from 'framer-motion';
import { Star, Shield, Users, Award, Compass, BookOpen, Sun, Moon, Zap } from 'lucide-react';

import panditJi from '../assets/pandit_ji.jpg';

const SectionHeader = ({ title, subtitle, light = false }) => (
    <div className="text-center mb-16 px-4">
        <motion.p
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className={`text-sm font-display tracking-[0.3em] uppercase mb-4 ${light ? 'text-starlight-gold/60' : 'text-starlight-gold'}`}
        >
            {subtitle}
        </motion.p>
        <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className={`text-4xl md:text-5xl font-display font-bold ${light ? 'text-white' : 'text-white'}`}
        >
            {title}
        </motion.h2>
    </div>
);

const Feature = ({ icon: Icon, title, desc, delay }) => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay }}
        className="glass-card p-6 rounded-2xl border border-white/5 hover:border-starlight-gold/30 transition-colors group"
    >
        <div className="w-12 h-12 bg-white/5 rounded-full flex items-center justify-center mb-4 text-starlight-gold group-hover:bg-starlight-gold/10 transition-all">
            <Icon className="w-6 h-6" />
        </div>
        <h3 className="text-xl font-bold text-white mb-2">{title}</h3>
        <p className="text-gray-400">{desc}</p>
    </motion.div>
);

const About = () => {
    return (
        <div className="py-20 px-4 bg-cosmic-black overflow-hidden">
            {/* Hero Section */}
            <div className="max-w-4xl mx-auto text-center mb-32 relative">
                <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-96 h-96 bg-deep-purple/20 blur-[120px] rounded-full pointer-events-none"></div>
                <motion.h1
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-6xl md:text-7xl font-display font-bold text-transparent bg-clip-text bg-gradient-to-r from-starlight-gold via-white to-orange-400 mb-8"
                >
                    Guiding Souls <br /> Since 2010
                </motion.h1>
                <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="text-xl text-gray-300 leading-relaxed max-w-2xl mx-auto"
                >
                    StarVeda was born from a desire to bridge ancient Vedic wisdom with the modern seeker.
                    We believe that the stars don't compel, they incline—and with the right guidance,
                    you can navigate your destiny with confidence.
                </motion.p>
            </div>

            {/* Core Features Grid */}
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto mb-32 px-4">
                <Feature
                    icon={Shield}
                    title="Trusted & Private"
                    desc="Your spiritual journey is sacred. We ensure 100% confidentiality for all consultations."
                    delay={0.1}
                />
                <Feature
                    icon={Award}
                    title="Certified Experts"
                    desc="Our astrologers are vetted through a rigorous 5-step process and have 10+ years of experience."
                    delay={0.2}
                />
                <Feature
                    icon={Star}
                    title="Ancient Accuracy"
                    desc="We combine traditional calculations with modern ephemeris data for precise predictions."
                    delay={0.3}
                />
                <Feature
                    icon={Users}
                    title="Community First"
                    desc="Join over 1,000 satisfied souls who have found clarity through our platform."
                    delay={0.4}
                />
            </div>

            {/* Meet Our Lead Astrologer Section */}
            <div className="max-w-7xl mx-auto mb-32 px-4">
                <SectionHeader
                    subtitle="Spiritual Leadership"
                    title="Meet Our Lead Astrologer"
                />
                <motion.div
                    initial={{ opacity: 0, y: 40 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="glass-card rounded-[3rem] overflow-hidden border border-white/10 shadow-3xl grid md:grid-cols-2 items-stretch"
                >
                    <div className="relative h-full min-h-[500px]">
                        <img
                            src={panditJi}
                            alt="Dr. Shashank Sultaniya"
                            className="absolute inset-0 w-full h-full object-cover grayscale-[20%] hover:grayscale-0 transition-all duration-700"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-cosmic-black via-transparent to-transparent md:bg-gradient-to-r md:from-transparent md:via-transparent md:to-cosmic-black/40"></div>
                    </div>
                    <div className="p-8 md:p-20 text-left flex flex-col justify-center bg-white/[0.02]">
                        <div className="inline-block px-4 py-1.5 bg-starlight-gold/10 border border-starlight-gold/20 rounded-full text-starlight-gold text-[10px] font-bold tracking-[0.3em] uppercase mb-8">
                            Founder & Visionary
                        </div>
                        <h2 className="text-4xl md:text-6xl font-display font-bold text-white mb-8">
                            Dr. Shashank <br />
                            <span className="text-starlight-gold">Sultaniya</span>
                        </h2>
                        <div className="space-y-6 text-gray-300 text-lg leading-relaxed font-light">
                            <p>
                                Dr. Shashank Sultaniya is a distinguished scholar in the field of Vedic sciences,
                                holding deep expertise in Jyotish Shastra, Vastu, and Cosmic vibrations.
                                Over the last 15 years, his mission has been to demystify astrology for the contemporary mind.
                            </p>
                            <p>
                                His unique methodology doesn't just predict the future—it empowers you to shape it
                                through conscious alignment with universal patterns.
                            </p>
                        </div>
                        <div className="mt-12 flex gap-10 border-t border-white/10 pt-10">
                            <div>
                                <div className="text-3xl font-bold text-white font-display">15+</div>
                                <div className="text-[10px] text-starlight-gold/60 uppercase tracking-[0.2em] mt-2 font-bold">Years of Wisdom</div>
                            </div>
                            <div>
                                <div className="text-3xl font-bold text-white font-display">15k+</div>
                                <div className="text-[10px] text-starlight-gold/60 uppercase tracking-[0.2em] mt-2 font-bold">Destinies Touched</div>
                            </div>
                        </div>
                    </div>
                </motion.div>
            </div>

            {/* Our Philosophy Section */}
            <div className="max-w-7xl mx-auto mb-32 px-4">
                <div className="grid md:grid-cols-2 gap-12 items-center">
                    <motion.div
                        initial={{ opacity: 0, x: -40 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                    >
                        <SectionHeader
                            subtitle="Cosmic Perspective"
                            title="Our Philosophy"
                        />
                        <div className="space-y-8">
                            <div className="flex gap-6">
                                <div className="w-14 h-14 bg-white/5 rounded-2xl flex items-center justify-center shrink-0 border border-white/5 text-starlight-gold">
                                    <Sun className="w-7 h-7" />
                                </div>
                                <div>
                                    <h4 className="text-xl font-bold text-white mb-2">Fate & Free Will</h4>
                                    <p className="text-gray-400">We believe that while your chart provides the map, you are the pilot. Our role is to show you the upcoming weather so you can navigate safely.</p>
                                </div>
                            </div>
                            <div className="flex gap-6">
                                <div className="w-14 h-14 bg-white/5 rounded-2xl flex items-center justify-center shrink-0 border border-white/5 text-starlight-gold">
                                    <Moon className="w-7 h-7" />
                                </div>
                                <div>
                                    <h4 className="text-xl font-bold text-white mb-2">Modern Relevance</h4>
                                    <p className="text-gray-400">Ancient sutras were written for a different era. We translate these profound truths into actionable insights for today’s challenges and opportunities.</p>
                                </div>
                            </div>
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, x: 40 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        className="glass-card p-10 rounded-[3rem] border border-white/10 relative overflow-hidden"
                    >
                        <div className="absolute top-0 right-0 p-8 opacity-10">
                            <Compass className="w-40 h-40 text-starlight-gold" />
                        </div>
                        <h3 className="text-2xl font-display font-bold text-white mb-6">The Path of Wisdom</h3>
                        <div className="space-y-6 relative z-10">
                            {[
                                { step: "01", title: "Birth Chart Mapping", desc: "Scientific calculation of planetary positions at the exact moment of your birth." },
                                { step: "02", title: "Dasha Analysis", desc: "Understanding the timing of events—when to act and when to wait." },
                                { step: "03", title: "Holistic Remedies", desc: "Practical corrections through gems, mantras, and lifestyle adjustments." }
                            ].map((item, idx) => (
                                <div key={idx} className="flex gap-6 items-start">
                                    <span className="text-starlight-gold font-display font-bold text-xl">{item.step}</span>
                                    <div>
                                        <h5 className="text-white font-bold mb-1">{item.title}</h5>
                                        <p className="text-sm text-gray-500">{item.desc}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </motion.div>
                </div>
            </div>

            {/* Techniques Grid */}
            <div className="max-w-7xl mx-auto mb-32 px-4 text-center">
                <SectionHeader subtitle="Ancient Science" title="Specialized Methodologies" />
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                    {[
                        { name: "Vedic", icon: BookOpen },
                        { name: "Nadi", icon: Compass },
                        { name: "KP System", icon: Zap },
                        { name: "Lal Kitab", icon: Moon },
                        { name: "Vastu", icon: Sun },
                        { name: "Numerology", icon: Star }
                    ].map((tech, idx) => (
                        <motion.div
                            key={idx}
                            initial={{ opacity: 0, scale: 0.9 }}
                            whileInView={{ opacity: 1, scale: 1 }}
                            transition={{ delay: idx * 0.1 }}
                            whileHover={{ y: -5 }}
                            className="glass-card p-6 rounded-3xl border border-white/5 flex flex-col items-center gap-4 hover:border-starlight-gold/20 cursor-default"
                        >
                            <tech.icon className="w-8 h-8 text-starlight-gold/70" />
                            <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">{tech.name}</span>
                        </motion.div>
                    ))}
                </div>
            </div>

            {/* Final Quote Section */}
            <div className="glass-card p-12 md:p-20 rounded-[4rem] text-center max-w-5xl mx-auto relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-deep-purple/30 via-transparent to-orange-400/10 pointer-events-none"></div>
                <div className="relative z-10">
                    <div className="w-16 h-16 bg-starlight-gold/10 rounded-full flex items-center justify-center mx-auto mb-8 border border-starlight-gold/20">
                        <Users className="w-8 h-8 text-starlight-gold" />
                    </div>
                    <h2 className="text-3xl md:text-4xl font-display font-bold text-white mb-8 leading-tight">
                        "Your destiny is not written in stone, <br className="hidden md:block" />
                        it is whispered by the stars."
                    </h2>
                    <p className="text-xl text-gray-400 italic max-w-2xl mx-auto">
                        Helping you translate those whispers into a life of purpose, peace, and prosperity.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default About;
