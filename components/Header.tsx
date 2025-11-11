
import React from 'react';

const DumbbellIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 mr-3 text-cyan-400" viewBox="0 0 24 24" fill="currentColor">
        <path d="M20.57 14.86L22 13.43L20.57 12L17 15.57L18.43 17L20.57 14.86M3.43 12L2 13.43L3.43 14.86L7 11.43L5.57 10L3.43 12M12.22 2L11.53 2.69L13.88 5.04L14.57 4.35C15.97 2.95 18.03 2.95 19.43 4.35C20.83 5.75 20.83 7.81 19.43 9.21L18.74 9.9L16.39 7.55L15.7 8.24L18.05 10.59L17.36 11.28L15 8.93L14.31 9.62L16.66 11.97L15.97 12.66L12.91 9.6L12.22 10.29L15.27 13.34L14.58 14.03L10.68 10.13L10 10.81L13.9 14.71L13.22 15.4L8.64 10.81L7.95 11.5L12.53 16.08L11.84 16.77L6.69 11.62L6 12.31L11.15 17.46L10.46 18.15L5.32 13L4.62 13.7L9.77 18.85L9.08 19.54L4.03 14.5L3.34 15.19L8.39 20.24L7.7 20.93L2.56 15.78C1.16 14.38 1.16 12.32 2.56 10.92C3.96 9.52 6.02 9.52 7.42 10.92L8.11 11.61L10.46 9.26L11.15 9.95L8.8 12.3L9.49 13L12.22 10.29V2Z" />
    </svg>
);

const Header: React.FC = () => {
  return (
    <header className="bg-gray-800/50 backdrop-blur-sm sticky top-0 z-50 shadow-lg shadow-cyan-500/10">
      <div className="container mx-auto px-4 py-4 flex items-center justify-center">
        <DumbbellIcon />
        <h1 className="text-3xl font-bold tracking-wider text-white">
          Gain<span className="text-cyan-400">Tracker</span>
        </h1>
      </div>
    </header>
  );
};

export default Header;
