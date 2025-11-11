
import React, { useState } from 'react';
import type { WorkoutSession, SetEntry } from '../types';

interface WorkoutSessionTrackerProps {
  session: WorkoutSession;
  onFinishWorkout: (session: WorkoutSession) => void;
}

const CheckIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
    </svg>
);

const PlusIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
    </svg>
);

const WorkoutSessionTracker: React.FC<WorkoutSessionTrackerProps> = ({ session: initialSession, onFinishWorkout }) => {
    const [session, setSession] = useState<WorkoutSession>(initialSession);

    const handleSetChange = (exerciseIndex: number, setIndex: number, field: keyof Omit<SetEntry, 'id' | 'completed'>, value: number) => {
        const newExercises = [...session.exercises];
        const newSets = [...newExercises[exerciseIndex].loggedSets];
        newSets[setIndex] = { ...newSets[setIndex], [field]: value };
        newExercises[exerciseIndex] = { ...newExercises[exerciseIndex], loggedSets: newSets };
        setSession({ ...session, exercises: newExercises });
    };

    const toggleSetComplete = (exerciseIndex: number, setIndex: number) => {
        const newExercises = [...session.exercises];
        const newSets = [...newExercises[exerciseIndex].loggedSets];
        const currentSet = newSets[setIndex];
        newSets[setIndex] = { ...currentSet, completed: !currentSet.completed };
        newExercises[exerciseIndex] = { ...newExercises[exerciseIndex], loggedSets: newSets };
        setSession({ ...session, exercises: newExercises });
    };

    const handleAddSet = (exerciseIndex: number) => {
        const newExercises = [...session.exercises];
        const exerciseToUpdate = newExercises[exerciseIndex];
        const newSets = [...exerciseToUpdate.loggedSets];
        const lastSet = newSets[newSets.length - 1] || { weight: 0, reps: 0 };
        newSets.push({
            id: `${exerciseIndex}-${newSets.length}`,
            weight: lastSet.weight,
            reps: lastSet.reps,
            completed: false,
        });
        newExercises[exerciseIndex] = { ...exerciseToUpdate, loggedSets: newSets };
        setSession({ ...session, exercises: newExercises });
    };

    const handleExerciseDetailChange = (exerciseIndex: number, field: 'rpe' | 'exerciseNotes', value: string | number) => {
        const newExercises = [...session.exercises];
        newExercises[exerciseIndex] = { ...newExercises[exerciseIndex], [field]: value };
        setSession({ ...session, exercises: newExercises });
    };
    
    const handleSessionDetailChange = (field: 'sorenessLevel' | 'fatigueLevel', value: string) => {
        const numValue = value ? parseInt(value, 10) : undefined;
        setSession(prev => ({ ...prev, [field]: numValue }));
    }

    const handleFinish = () => {
        // Assume an average workout duration if not tracked.
        const sessionToSave = { ...session, durationMinutes: session.durationMinutes || 90 };
        onFinishWorkout(sessionToSave);
    }

    return (
        <main className="container mx-auto px-4 py-8">
            <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
                <div>
                    <h2 className="text-4xl font-bold text-white">{session.day}'s Workout</h2>
                    <p className="text-xl text-cyan-400">{session.focus}</p>
                </div>
                <button
                    onClick={handleFinish}
                    className="w-full md:w-auto bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-6 rounded-lg transition-colors shadow-lg shadow-green-500/20"
                >
                    Finish & Save
                </button>
            </div>

            <div className="space-y-8">
                {session.exercises.map((exercise, exerciseIndex) => (
                    <div key={exercise.name} className="bg-gray-800 rounded-xl shadow-lg p-4 md:p-6">
                        <h3 className="text-2xl font-bold text-white mb-1">{exercise.name}</h3>
                        <p className="text-gray-400 mb-4">Target: {exercise.sets} sets of {exercise.reps} reps</p>

                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[400px] text-left">
                                <thead>
                                    <tr className="border-b border-gray-700">
                                        <th className="p-2 text-sm font-semibold text-gray-400 uppercase w-1/6">Set</th>
                                        <th className="p-2 text-sm font-semibold text-gray-400 uppercase w-2/6">Weight (kg)</th>
                                        <th className="p-2 text-sm font-semibold text-gray-400 uppercase w-2/6">Reps</th>
                                        <th className="p-2 text-sm font-semibold text-gray-400 uppercase w-1/6 text-center">Done</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {exercise.loggedSets.map((set, setIndex) => (
                                        <tr key={set.id} className={`border-t border-gray-700/50 transition-colors ${set.completed ? 'bg-green-500/10' : ''}`}>
                                            <td className="p-2 font-bold text-lg text-white">{setIndex + 1}</td>
                                            <td className="p-2">
                                                <input
                                                    type="number"
                                                    value={set.weight}
                                                    onChange={(e) => handleSetChange(exerciseIndex, setIndex, 'weight', parseFloat(e.target.value) || 0)}
                                                    className="w-24 bg-gray-700 p-2 rounded focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                                    placeholder="0"
                                                />
                                            </td>
                                            <td className="p-2">
                                                <input
                                                    type="number"
                                                    value={set.reps}
                                                    onChange={(e) => handleSetChange(exerciseIndex, setIndex, 'reps', parseInt(e.target.value, 10) || 0)}
                                                    className="w-24 bg-gray-700 p-2 rounded focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                                    placeholder="0"
                                                />
                                            </td>
                                            <td className="p-2 text-center">
                                                <button onClick={() => toggleSetComplete(exerciseIndex, setIndex)} className={`p-2 rounded-full transition-colors ${set.completed ? 'bg-green-500' : 'bg-gray-600 hover:bg-gray-500'}`}>
                                                    <CheckIcon />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <button onClick={() => handleAddSet(exerciseIndex)} className="mt-4 flex items-center text-cyan-400 hover:text-cyan-300 font-semibold transition-colors">
                             <PlusIcon /> <span className="ml-2">Add Set</span>
                        </button>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6 border-t border-gray-700/50 pt-4">
                            <div>
                                <label htmlFor={`rpe-${exerciseIndex}`} className="block text-sm font-medium text-gray-300 mb-1">RPE (1-10)</label>
                                <input
                                    id={`rpe-${exerciseIndex}`}
                                    type="number"
                                    min="1"
                                    max="10"
                                    value={exercise.rpe}
                                    onChange={(e) => handleExerciseDetailChange(exerciseIndex, 'rpe', e.target.value ? parseInt(e.target.value, 10) : '')}
                                    className="w-full bg-gray-700 p-2 rounded focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                />
                            </div>
                            <div>
                                <label htmlFor={`notes-${exerciseIndex}`} className="block text-sm font-medium text-gray-300 mb-1">Notes</label>
                                <textarea
                                    id={`notes-${exerciseIndex}`}
                                    value={exercise.exerciseNotes}
                                    onChange={(e) => handleExerciseDetailChange(exerciseIndex, 'exerciseNotes', e.target.value)}
                                    className="w-full bg-gray-700 p-2 rounded focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                    rows={2}
                                />
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="mt-8 bg-gray-800 rounded-xl p-6">
                 <h3 className="text-2xl font-bold text-white mb-4 text-center">Overall Session Feedback</h3>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-lg mx-auto">
                    <div>
                        <label htmlFor="sorenessLevel" className="block text-sm font-medium text-gray-300 mb-2 text-center">Soreness Level (1-5)</label>
                        <input
                            id="sorenessLevel"
                            type="number"
                            min="1"
                            max="5"
                            value={session.sorenessLevel || ''}
                            onChange={(e) => handleSessionDetailChange('sorenessLevel', e.target.value)}
                            className="w-full bg-gray-700 p-2 rounded text-center focus:outline-none focus:ring-2 focus:ring-cyan-500"
                            placeholder="e.g., 3"
                        />
                    </div>
                    <div>
                        <label htmlFor="fatigueLevel" className="block text-sm font-medium text-gray-300 mb-2 text-center">Fatigue Level (1-5)</label>
                        <input
                            id="fatigueLevel"
                            type="number"
                            min="1"
                            max="5"
                            value={session.fatigueLevel || ''}
                            onChange={(e) => handleSessionDetailChange('fatigueLevel', e.target.value)}
                            className="w-full bg-gray-700 p-2 rounded text-center focus:outline-none focus:ring-2 focus:ring-cyan-500"
                            placeholder="e.g., 2"
                        />
                    </div>
                 </div>
            </div>
            
            <div className="mt-8 text-center">
                 <button
                    onClick={handleFinish}
                    className="w-full md:w-auto bg-green-500 hover:bg-green-600 text-white font-bold py-3 px-12 rounded-full transition-all duration-300 ease-in-out transform hover:scale-105 shadow-lg shadow-green-500/30"
                >
                    Finish Workout & Save
                </button>
            </div>
        </main>
    );
};

export default WorkoutSessionTracker;
