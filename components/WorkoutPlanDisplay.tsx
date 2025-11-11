
import React from 'react';
import type { WorkoutPlan, DailyWorkout, Exercise } from '../types';

interface WorkoutPlanDisplayProps {
  plan: WorkoutPlan;
  onStartWorkout: (dailyWorkout: DailyWorkout) => void;
}

const ExerciseCard: React.FC<{ exercise: Exercise }> = ({ exercise }) => (
  <li className="flex justify-between items-center py-3 px-4 bg-gray-700/50 rounded-lg">
    <div>
      <p className="font-semibold text-white">{exercise.name}</p>
      {exercise.notes && <p className="text-sm text-gray-400">{exercise.notes}</p>}
    </div>
    <div className="text-right">
      <p className="font-mono text-cyan-400">{exercise.sets} sets</p>
      <p className="font-mono text-cyan-400">{exercise.reps} reps</p>
    </div>
  </li>
);

const DailyWorkoutCard: React.FC<{ dailyWorkout: DailyWorkout, onStartWorkout: (dailyWorkout: DailyWorkout) => void }> = ({ dailyWorkout, onStartWorkout }) => (
    <div className="bg-gray-800 rounded-xl shadow-lg overflow-hidden flex flex-col justify-between transform hover:scale-105 hover:shadow-cyan-500/20 transition-all duration-300">
        <div>
            <div className="p-5 bg-gray-700">
            <h4 className="text-xl font-bold text-white">{dailyWorkout.day}</h4>
            <p className="text-cyan-400 font-semibold">{dailyWorkout.focus}</p>
            </div>
            <ul className="p-5 space-y-3">
            {dailyWorkout.exercises.map((exercise, index) => (
                <ExerciseCard key={index} exercise={exercise} />
            ))}
            </ul>
        </div>
        <div className="p-5 mt-auto">
            <button
                onClick={() => onStartWorkout(dailyWorkout)}
                className="w-full bg-cyan-500 hover:bg-cyan-600 text-white font-bold py-2 px-4 rounded-lg transition-all duration-300 transform hover:scale-105"
            >
                Start Workout
            </button>
        </div>
    </div>
);

const WorkoutPlanDisplay: React.FC<WorkoutPlanDisplayProps> = ({ plan, onStartWorkout }) => {
  return (
    <div className="mt-12">
      <h2 className="text-4xl font-bold text-center mb-4">Your Weekly Workout Plan</h2>
      <p className="text-center text-gray-400 max-w-2xl mx-auto mb-10">{plan.summary}</p>
      <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8`}>
        {plan.week.map((dailyWorkout, index) => (
          <DailyWorkoutCard key={index} dailyWorkout={dailyWorkout} onStartWorkout={onStartWorkout} />
        ))}
      </div>
    </div>
  );
};

export default WorkoutPlanDisplay;
