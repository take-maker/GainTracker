
import React from 'react';

const HeroSection: React.FC = () => {
  return (
    <div className="text-center py-10">
      <h1 className="text-5xl md:text-6xl font-extrabold mb-4">
        Welcome to <span className="text-cyan-400">GainTracker</span>
      </h1>
      <p className="text-lg md:text-xl text-gray-300 max-w-3xl mx-auto">
        Your personal AI coach for building muscle, losing fat, and achieving your fitness goals.
        Fill out your profile below to get a custom workout plan generated just for you.
      </p>
    </div>
  );
};

export default HeroSection;
