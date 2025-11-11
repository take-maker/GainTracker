
import React, { useMemo } from 'react';
import type { WorkoutSession, UserProfile, WorkoutStats, RecoveryStatus, WorkoutPlan } from '../types';
import { calculateStats, calculateRecoveryStatus } from '../utils/statsUtils';
import { getFocusColorClass } from '../utils/colorUtils';
import TodaysSuggestion from './TodaysSuggestion';

interface StatsDashboardProps {
    history: WorkoutSession[];
    profile: UserProfile;
    plan: WorkoutPlan | null;
}

const StatCard: React.FC<{ title: string; value: string | number; unit?: string }> = ({ title, value, unit }) => (
    <div className="bg-gray-800 p-6 rounded-xl shadow-lg text-center transform hover:scale-105 transition-transform duration-300">
        <p className="text-sm text-gray-400 font-semibold uppercase tracking-wider">{title}</p>
        <p className="text-4xl font-bold text-cyan-400 mt-2">
            {value}
            {unit && <span className="text-lg ml-1 text-gray-300">{unit}</span>}
        </p>
    </div>
);

const RecoveryStatusCard: React.FC<{ part: string; status: RecoveryStatus[string]}> = ({ part, status }) => {
    const statusColors = {
        'Ready': 'bg-green-500/20 text-green-300 border-green-500',
        'Recovering': 'bg-yellow-500/20 text-yellow-300 border-yellow-500',
        'Rest Needed': 'bg-red-500/20 text-red-300 border-red-500',
    };
    return (
        <div className={`p-4 rounded-lg border-l-4 ${statusColors[status.status]}`}>
            <div className="flex justify-between items-center">
                <span className="font-bold text-lg text-white">{part}</span>
                <span className="font-semibold text-sm">{status.status}</span>
            </div>
            <p className="text-xs text-gray-400 mt-1">
                Last trained: {status.daysSince} day{status.daysSince !== 1 ? 's' : ''} ago (Soreness: {status.soreness}/5)
            </p>
             <p className="text-xs text-gray-300 mt-1">
                AI Recommends: ~<span className="font-bold">{status.recommendedRestDays} days</span> rest for full recovery.
            </p>
        </div>
    );
};


const StatsDashboard: React.FC<StatsDashboardProps> = ({ history, profile, plan }) => {
    const stats: WorkoutStats = useMemo(() => calculateStats(history, profile), [history, profile]);
    const recoveryStatus: RecoveryStatus = useMemo(() => calculateRecoveryStatus(history), [history]);

    if (history.length === 0) {
        return (
            <div className="text-center my-16">
                 <h2 className="text-3xl font-bold text-white mb-4">Statistics & Progress</h2>
                 <p className="text-gray-400">Complete your first workout to see your stats here!</p>
            </div>
        )
    }

    const sortedFrequency = Object.entries(stats.bodyPartFrequency).sort(([,a],[,b]) => b-a);
    const maxFrequency = sortedFrequency.length > 0 ? sortedFrequency[0][1] : 0;
    const sortedRecovery = Object.entries(recoveryStatus).sort((a,b) => a[1].daysSince - b[1].daysSince);

    return (
        <div className="my-12">
            <h2 className="text-4xl font-bold text-center mb-6">Statistics & Progress</h2>
            
            <TodaysSuggestion plan={plan} recoveryStatus={recoveryStatus} />

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto mt-10">
                <StatCard title="Total Workouts" value={stats.totalWorkouts} />
                <StatCard title="Total Volume" value={stats.totalVolume.toLocaleString()} unit="kg" />
                <StatCard title="Est. Calories Burned" value={stats.estimatedCaloriesBurned.toLocaleString()} unit="kcal" />
                <StatCard title="Favorite Exercise" value={stats.favoriteExercise || 'N/A'} />
            </div>

            <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 mt-12">
                <div className="bg-gray-800/50 p-6 rounded-xl shadow-lg">
                    <h3 className="text-2xl font-bold text-white mb-6 text-center">Body Part Frequency</h3>
                    <div className="space-y-4">
                        {sortedFrequency.map(([part, count]) => (
                            <div key={part} className="flex items-center">
                                <span className="w-24 text-right mr-4 font-semibold text-gray-300">{part}</span>
                                <div className="flex-1 bg-gray-700 rounded-full h-6">
                                    <div
                                        className={`${getFocusColorClass(part)} h-6 rounded-full flex items-center justify-end px-2 text-sm font-bold text-white`}
                                        style={{ width: `${maxFrequency > 0 ? (count / maxFrequency) * 100 : 0}%` }}
                                        title={`${count} session(s)`}
                                    >
                                        {count}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="bg-gray-800/50 p-6 rounded-xl shadow-lg">
                    <h3 className="text-2xl font-bold text-white mb-6 text-center">Recovery Status</h3>
                    <div className="space-y-3">
                         {sortedRecovery.length > 0 ? sortedRecovery.map(([part, status]) => (
                            <RecoveryStatusCard key={part} part={part} status={status} />
                         )) : <p className="text-center text-gray-400">Record a workout with soreness levels to see recovery status.</p>}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StatsDashboard;