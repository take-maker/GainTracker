
import type { WorkoutSession, WorkoutStats, BodyPartFrequency, UserProfile, RecoveryStatus } from '../types';

export const getMuscleGroupFromFocus = (focus: string): string => {
    const focusLower = focus.toLowerCase();
    if (focusLower.includes('chest')) return 'Chest';
    if (focusLower.includes('back')) return 'Back';
    if (focusLower.includes('leg') || focusLower.includes('glutes')) return 'Legs';
    if (focusLower.includes('shoulder')) return 'Shoulders';
    if (focusLower.includes('arm') || focusLower.includes('bicep') || focusLower.includes('tricep')) return 'Arms';
    if (focusLower.includes('core') || focusLower.includes('abs')) return 'Core';
    if (focusLower.includes('full body')) return 'Full Body';
    return 'Other';
};

export const calculateStats = (history: WorkoutSession[], profile: UserProfile): WorkoutStats => {
    let totalVolume = 0;
    let estimatedCaloriesBurned = 0;
    const bodyPartFrequency: BodyPartFrequency = {};
    const exerciseFrequency: { [key: string]: number } = {};

    const METS_VALUE = 6.0; // METs for vigorous weight lifting
    const CALORIE_FACTOR = 1.05;
    const userWeight = Number(profile.weight) || 75; // Use default if profile weight is not set

    history.forEach(session => {
        // Calculate Body Part Frequency
        const muscleGroup = getMuscleGroupFromFocus(session.focus);
        bodyPartFrequency[muscleGroup] = (bodyPartFrequency[muscleGroup] || 0) + 1;

        // Calculate Calories Burned for the session
        const durationHours = (session.durationMinutes || 90) / 60; // Assume 90 mins if not specified
        estimatedCaloriesBurned += METS_VALUE * userWeight * durationHours * CALORIE_FACTOR;

        session.exercises.forEach(exercise => {
            // Calculate Total Volume
            exercise.loggedSets.forEach(set => {
                if (set.completed && set.weight > 0 && set.reps > 0) {
                    totalVolume += set.weight * set.reps;
                }
            });

            // Track Exercise Frequency
            exerciseFrequency[exercise.name] = (exerciseFrequency[exercise.name] || 0) + 1;
        });
    });

    const favoriteExercise = Object.entries(exerciseFrequency).sort(([, a], [, b]) => b - a)[0]?.[0] || '';

    return {
        totalWorkouts: history.length,
        totalVolume: Math.round(totalVolume),
        favoriteExercise,
        bodyPartFrequency,
        estimatedCaloriesBurned: Math.round(estimatedCaloriesBurned),
    };
};


export const calculateRecoveryStatus = (history: WorkoutSession[]): RecoveryStatus => {
    const lastWorkoutByBodyPart: { [key: string]: WorkoutSession } = {};

    // Find the latest workout for each body part
    history.forEach(session => {
        const muscleGroup = getMuscleGroupFromFocus(session.focus);
        if (!lastWorkoutByBodyPart[muscleGroup] || new Date(session.date) > new Date(lastWorkoutByBodyPart[muscleGroup].date)) {
            lastWorkoutByBodyPart[muscleGroup] = session;
        }
    });

    const recoveryStatus: RecoveryStatus = {};
    const now = new Date();

    Object.keys(lastWorkoutByBodyPart).forEach(part => {
        const lastWorkout = lastWorkoutByBodyPart[part];
        const lastWorkoutDate = new Date(lastWorkout.date);
        const daysSince = Math.floor((now.getTime() - lastWorkoutDate.getTime()) / (1000 * 3600 * 24));
        const soreness = lastWorkout.sorenessLevel || 1; // Default to 1 if not provided
        const fatigue = lastWorkout.fatigueLevel || 1; // Default to 1 if not provided

        // Base rest days on muscle group size
        const baseRestDays: { [key: string]: number } = {
            'Chest': 2, 'Back': 2, 'Legs': 3, 'Full Body': 2,
            'Shoulders': 1.5, 'Arms': 1, 'Core': 1, 'Other': 1,
        };
        
        // Adjust rest based on local muscle soreness
        const sorenessAdjustment = (soreness - 1) * 0.5; // Adds 0 to 2 days based on soreness 1-5
        
        // Adjust rest based on systemic (overall) fatigue
        const fatigueAdjustment = (fatigue - 1) * 0.25; // Adds 0 to 1 day based on fatigue 1-5

        const recommendedRestDays = (baseRestDays[part] || 1) + sorenessAdjustment + fatigueAdjustment;
        
        let status: 'Ready' | 'Recovering' | 'Rest Needed' = 'Ready';
        if (daysSince < recommendedRestDays * 0.75) { // Needs significant portion of recovery time
             status = 'Rest Needed';
        } else if (daysSince < recommendedRestDays) {
             status = 'Recovering';
        }

        recoveryStatus[part] = {
            lastTrainedDate: lastWorkout.date,
            daysSince,
            soreness,
            status,
            recommendedRestDays: Math.round(recommendedRestDays * 2) / 2, // Round to nearest 0.5
        };
    });

    return recoveryStatus;
};
