
import React from 'react';
import type { WorkoutPlan, RecoveryStatus } from '../types';
import { getMuscleGroupFromFocus } from '../utils/statsUtils';

interface TodaysSuggestionProps {
    plan: WorkoutPlan | null;
    recoveryStatus: RecoveryStatus;
}

const InfoIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);

const TodaysSuggestion: React.FC<TodaysSuggestionProps> = ({ plan, recoveryStatus }) => {
    if (!plan) return null;

    const today = new Date().toLocaleString('en-us', {  weekday: 'long' });
    const scheduledWorkout = plan.week.find(d => d.day.toLowerCase() === today.toLowerCase());

    let title = `Today's AI Coach (${today})`;
    let message = "";
    let suggestionType: 'train' | 'rest' | 'alternative' = 'rest';

    if (scheduledWorkout) {
        const muscleGroup = getMuscleGroupFromFocus(scheduledWorkout.focus);
        const recovery = recoveryStatus[muscleGroup];

        if (!recovery || recovery.status === 'Ready') {
            suggestionType = 'train';
            message = `Today is ${scheduledWorkout.focus} day. Your muscles are recovered and ready to go. Stick to the plan and have a great workout!`;
        } else if (recovery.status === 'Recovering') {
            suggestionType = 'alternative';
            message = `Today is scheduled for ${scheduledWorkout.focus}, but your muscles are still recovering. Consider a lighter session, reducing volume by 20-30%, or swapping with a rest day.`;
        } else { // Rest Needed
            suggestionType = 'rest';
            const readyMuscles = Object.entries(recoveryStatus).filter(([,r]) => r.status === 'Ready');
            if (readyMuscles.length > 0) {
                 const alternativeMuscle = readyMuscles[0][0];
                 message = `Your ${muscleGroup} need more rest. It's highly recommended to take a rest day. If you must train, consider working on a recovered muscle group like ${alternativeMuscle}.`;
            } else {
                 message = `Your ${muscleGroup} need more rest. It's highly recommended to take a rest day to allow your body to rebuild and get stronger.`;
            }
        }
    } else {
        suggestionType = 'rest';
        const readyAndRested = Object.entries(recoveryStatus)
            .filter(([, r]) => r.status === 'Ready')
            .sort(([, a], [, b]) => b.daysSince - a.daysSince);
        
        if (readyAndRested.length > 0) {
            const muscleToTrain = readyAndRested[0][0];
            message = `Today is a scheduled rest day. However, your ${muscleToTrain} are fully recovered and have had the most rest. If you're feeling energetic, an optional light session for ${muscleToTrain} could be beneficial.`;
        } else {
            message = `Today is a scheduled rest day. Your body is busy recovering from previous workouts. Enjoy the rest—it's just as important as training!`;
        }
    }

    const themeColors = {
        train: 'border-green-500 bg-green-500/10',
        rest: 'border-blue-500 bg-blue-500/10',
        alternative: 'border-yellow-500 bg-yellow-500/10',
    };

    return (
        <div className={`max-w-6xl mx-auto border-l-4 p-6 rounded-r-lg shadow-lg ${themeColors[suggestionType]}`}>
            <div className="flex items-start space-x-4">
                <div className="flex-shrink-0">
                    <InfoIcon />
                </div>
                <div>
                    <h3 className="text-2xl font-bold text-white mb-2">{title}</h3>
                    <p className="text-gray-300">{message}</p>
                </div>
            </div>
        </div>
    );
};

export default TodaysSuggestion;
