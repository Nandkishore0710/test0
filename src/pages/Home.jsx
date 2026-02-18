import React from 'react';
import Hero from '../components/Hero';
import ConsultationPlans from '../components/ConsultationPlans';

const Home = () => {
    return (
        <div className="space-y-20">
            <Hero />
            <ConsultationPlans />
        </div>
    );
};

export default Home;
