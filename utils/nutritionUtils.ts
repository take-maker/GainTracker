
import type { UserProfile, NutritionGoals } from '../types';
import { TrainingGoal } from '../types';

export const calculateNutritionGoals = (profile: UserProfile): NutritionGoals | null => {
    const weight = Number(profile.weight);
    const height = Number(profile.height);
    const age = Number(profile.age);
    
    if (!weight || !height || !age || !profile.gender) {
        return null;
    }

    // 1. Calculate BMR using Harris-Benedict equation
    let bmr = 0;
    if (profile.gender === 'Male') {
        bmr = 88.362 + (13.397 * weight) + (4.799 * height) - (5.677 * age);
    } else if (profile.gender === 'Female') {
        bmr = 447.593 + (9.247 * weight) + (3.098 * height) - (4.330 * age);
    } else { // 'Other' - use an average calculation
        const bmrMale = 88.362 + (13.397 * weight) + (4.799 * height) - (5.677 * age);
        const bmrFemale = 447.593 + (9.247 * weight) + (3.098 * height) - (4.330 * age);
        bmr = (bmrMale + bmrFemale) / 2;
    }

    // 2. Determine Activity Multiplier based on frequency
    let activityMultiplier = 1.2; // Sedentary as default
    if (profile.frequency >= 1 && profile.frequency <= 2) {
        activityMultiplier = 1.375; // Lightly active
    } else if (profile.frequency >= 3 && profile.frequency <= 5) {
        activityMultiplier = 1.55; // Moderately active
    } else if (profile.frequency >= 6) {
        activityMultiplier = 1.725; // Very active
    }

    // 3. Calculate TDEE
    const tdee = Math.round(bmr * activityMultiplier);

    // 4. Adjust calories based on goal
    let calorieGoal = tdee;
    const calorieAdjustment = 400; // a moderate surplus/deficit
    if (profile.goal === TrainingGoal.BULKING) {
        calorieGoal += calorieAdjustment;
    } else if (profile.goal === TrainingGoal.CUTTING) {
        calorieGoal -= calorieAdjustment;
    }

    // 5. Calculate Macronutrients (PFC)
    // Protein: 2.2g per kg of bodyweight
    const proteinGoal = Math.round(weight * 2.2);
    const proteinCalories = proteinGoal * 4;

    // Fat: 25% of total calories
    const fatCalories = calorieGoal * 0.25;
    const fatGoal = Math.round(fatCalories / 9);
    
    // Carbs: Remaining calories
    const carbCalories = calorieGoal - proteinCalories - fatCalories;
    const carbGoal = Math.round(carbCalories / 4);

    return {
        tdee,
        calorieGoal: Math.round(calorieGoal),
        proteinGoal,
        carbGoal,
        fatGoal,
    };
};
