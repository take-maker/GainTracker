
import React, { useState } from 'react';
import type { WorkoutSession } from '../types';

interface WorkoutHistoryDisplayProps {
    history: WorkoutSession[];
    selectedDate: string | null;
    onClearFilter: () => void;
}

const ChevronDownIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={`h-6 w-6 transition-transform duration-300 ${className}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
    </svg>
);

const WorkoutHistoryDisplay: React.FC<WorkoutHistoryDisplayProps> = ({ history, selectedDate, onClearFilter }) => {
    const [expandedSessionId, setExpandedSessionId] = useState<string | null>(history.length === 1 ? history[0].id : null);

    const toggleSession = (sessionId: string) => {
        setExpandedSessionId(expandedSessionId === sessionId ? null : sessionId);
    };

    const Title = () => {
        if (selectedDate) {
            const date = new Date(selectedDate);
            // Adjust for timezone offset to show correct date
            const timezoneOffset = date.getTimezoneOffset() * 60000;
            const adjustedDate = new Date(date.getTime() + timezoneOffset);

            return (
                <div className="flex flex-col md:flex-row items-center justify-center gap-4">
                    <h2 className="text-3xl md:text-4xl font-bold text-center">
                        Workout Log for {adjustedDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                    </h2>
                    <button onClick={onClearFilter} className="text-sm bg-gray-600 hover:bg-gray-500 text-white font-semibold py-1 px-3 rounded-full transition-colors">
                        Show All
                    </button>
                </div>
            )
        }
        return <h2 className="text-4xl font-bold text-center">Workout Log Details</h2>;
    };

    return (
        <div className="mt-16">
            <div className="mb-10"><Title /></div>
            
            {history.length === 0 ? (
                <p className="text-center text-gray-400">
                    {selectedDate ? "No workout recorded for this day." : "No workouts recorded yet. Complete a session to see it here!"}
                </p>
            ) : (
                <div className="space-y-4 max-w-4xl mx-auto">
                    {history.map((session) => {
                        const isExpanded = expandedSessionId === session.id;
                        return (
                            <div key={session.id} className="bg-gray-800 rounded-lg shadow-md overflow-hidden">
                                <button
                                    onClick={() => toggleSession(session.id)}
                                    className="w-full flex justify-between items-center p-4 text-left hover:bg-gray-700/50 transition-colors"
                                    aria-expanded={isExpanded}
                                    aria-controls={`session-details-${session.id}`}
                                >
                                    <div>
                                        <p className="font-bold text-lg text-white">{new Date(session.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                                        <p className="font-semibold text-cyan-400">{session.focus}</p>
                                    </div>
                                    <div className="flex items-center">
                                        <span className="text-gray-300 mr-4">View Details</span>
                                        <ChevronDownIcon className={isExpanded ? 'rotate-180' : ''} />
                                    </div>
                                </button>
                                <div
                                    id={`session-details-${session.id}`}
                                    className={`transition-all duration-500 ease-in-out overflow-hidden ${isExpanded ? 'max-h-[2000px] p-4' : 'max-h-0'}`}
                                >
                                    <div className="border-t border-gray-700 pt-4 space-y-4">
                                        {session.exercises.map((exercise, exIndex) => (
                                            <div key={exIndex} className="bg-gray-700/50 p-3 rounded-md">
                                                <h4 className="font-bold text-white text-lg">{exercise.name}</h4>
                                                <ul className="mt-2 text-sm text-gray-300 space-y-1 pl-2">
                                                    {exercise.loggedSets.map((set, setIndex) => (
                                                        <li key={set.id} className="flex justify-between items-center">
                                                            <span>Set {setIndex + 1}:</span>
                                                            <span className="font-mono">{set.weight} kg x {set.reps} reps</span>
                                                        </li>
                                                    ))}
                                                </ul>
                                                {exercise.rpe && <p className="mt-2 text-xs text-gray-400">RPE: <span className="font-semibold">{exercise.rpe}</span></p>}
                                                {exercise.exerciseNotes && <p className="mt-1 text-xs text-gray-400">Notes: <span className="italic">"{exercise.exerciseNotes}"</span></p>}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default WorkoutHistoryDisplay;
