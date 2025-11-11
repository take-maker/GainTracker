
import React from 'react';

type View = 'plan' | 'calendar' | 'stats' | 'nutrition';

interface ViewToggleProps {
  activeView: View;
  setActiveView: (view: View) => void;
}

const ViewToggle: React.FC<ViewToggleProps> = ({ activeView, setActiveView }) => {
  const baseClasses = "w-full md:w-auto font-bold py-2 px-6 rounded-lg transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900";
  const activeClasses = "bg-cyan-500 text-white shadow-lg";
  const inactiveClasses = "bg-gray-700 text-gray-300 hover:bg-gray-600";

  return (
    <div className="flex flex-wrap justify-center items-center my-8 p-1 bg-gray-800 rounded-lg space-x-2 max-w-xl mx-auto">
      <button
        onClick={() => setActiveView('plan')}
        className={`${baseClasses} ${activeView === 'plan' ? activeClasses : inactiveClasses}`}
        aria-pressed={activeView === 'plan'}
      >
        Plan
      </button>
      <button
        onClick={() => setActiveView('calendar')}
        className={`${baseClasses} ${activeView === 'calendar' ? activeClasses : inactiveClasses}`}
        aria-pressed={activeView === 'calendar'}
      >
        Calendar & History
      </button>
      <button
        onClick={() => setActiveView('stats')}
        className={`${baseClasses} ${activeView === 'stats' ? activeClasses : inactiveClasses}`}
        aria-pressed={activeView === 'stats'}
      >
        Stats
      </button>
      <button
        onClick={() => setActiveView('nutrition')}
        className={`${baseClasses} ${activeView === 'nutrition' ? activeClasses : inactiveClasses}`}
        aria-pressed={activeView === 'nutrition'}
      >
        Nutrition
      </button>
    </div>
  );
};

export default ViewToggle;
