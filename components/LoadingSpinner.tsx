
import React from 'react';

const LoadingSpinner: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center my-16">
      <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-cyan-500"></div>
      <p className="mt-4 text-lg text-cyan-400 font-semibold">Generating your personalized plan...</p>
      <p className="text-gray-400">This may take a moment.</p>
    </div>
  );
};

export default LoadingSpinner;
