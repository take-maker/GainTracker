
import React, { useMemo } from 'react';
import type { UserProfile, NutritionGoals, Meal, DailyIntakeSummary } from '../types'; // Import DailyIntakeSummary
import { calculateNutritionGoals } from '../utils/nutritionUtils';
import MealLogger from './MealLogger';

interface NutritionDashboardProps {
    profile: UserProfile;
    dailyLog: Meal[];
    onLogMeal: (meal: Omit<Meal, 'id'>) => void;
}

const NutritionCard: React.FC<{ title: string; value: number; unit: string; description?: string; color: string }> = ({ title, value, unit, description, color }) => (
    <div className={`bg-gray-800 p-6 rounded-xl shadow-lg text-center border-t-4 ${color} flex flex-col items-center justify-center transform hover:scale-105 transition-transform duration-300`}>
        <p className="text-sm text-gray-400 font-semibold uppercase tracking-wider">{title}</p>
        <p className="text-5xl font-bold text-white mt-2">
            {value.toLocaleString()}
            <span className="text-xl ml-1 text-gray-300">{unit}</span>
        </p>
        {description && <p className="text-xs text-gray-400 mt-2">{description}</p>}
    </div>
);

const ProgressBar: React.FC<{ value: number; max: number; color: string; label: string; }> = ({ value, max, color, label }) => {
    const percentage = Math.min((value / max) * 100, 100);
    const displayValue = value.toLocaleString();
    const displayMax = max.toLocaleString();

    let barColor = color;
    if (value < max * 0.75) {
        barColor = 'bg-red-500'; // Warning if significantly under
    } else if (value >= max * 1.1) {
        barColor = 'bg-yellow-500'; // Caution if significantly over
    }

    return (
        <div>
            <div className="flex justify-between items-center mb-1">
                <span className="text-sm font-semibold text-white">{label}</span>
                <span className="text-sm font-mono text-gray-300">{displayValue} / {displayMax} g</span>
            </div>
            <div className="w-full bg-gray-700 rounded-full h-4">
                <div className={`h-4 rounded-full ${barColor}`} style={{ width: `${percentage}%` }}></div>
            </div>
        </div>
    );
};


const FoodEquivalents: React.FC<{ proteinGoal: number }> = ({ proteinGoal }) => {
    const foods = [
        { name: 'Chicken Breast', proteinPer100g: 31 },
        { name: 'Salmon', proteinPer100g: 20 },
        { name: 'Eggs (large)', proteinPerUnit: 6, unit: 'pcs' },
        { name: 'Tofu', proteinPer100g: 8 },
        { name: 'Greek Yogurt', proteinPer100g: 10 },
    ];
    return (
        <div className="bg-gray-800/50 p-6 rounded-xl mt-8">
            <h3 className="text-xl font-bold text-white mb-4">Food Equivalents</h3>
            <p className="text-sm text-gray-400 mb-4">To reach your protein goal of <span className="font-bold text-cyan-400">{proteinGoal}g</span>, you could eat approximately:</p>
            <ul className="space-y-2 text-sm">
                {foods.map(food => {
                    const amount = food.proteinPer100g 
                        ? Math.round(proteinGoal / food.proteinPer100g * 100) 
                        : Math.round(proteinGoal / food.proteinPerUnit!);
                    return (
                        <li key={food.name} className="flex justify-between items-center bg-gray-700/50 p-2 rounded-md">
                            <span className="text-gray-300">{food.name}</span>
                            <span className="font-mono text-cyan-300">{amount.toLocaleString()} {food.unit || 'g'}</span>
                        </li>
                    )
                })}
            </ul>
        </div>
    );
};

// Fix: Change the type of `currentIntake` to `DailyIntakeSummary`
const NutritionFeedback: React.FC<{ currentIntake: DailyIntakeSummary; goals: NutritionGoals }> = ({ currentIntake, goals }) => {
    let message = "You're doing great! Keep logging your meals.";
    let textColor = "text-green-400";

    const proteinProgress = currentIntake.protein / goals.proteinGoal;
    const calorieProgress = currentIntake.calories / goals.calorieGoal;

    if (calorieProgress < 0.75) {
        message = "Your calorie intake is significantly low. Consider adding a meal or snack to meet your goals.";
        textColor = "text-orange-400";
    } else if (calorieProgress > 1.2) {
        message = "Your calorie intake is quite high. You might want to adjust your next meal or increase activity.";
        textColor = "text-red-400";
    } else if (proteinProgress < 0.75) {
        message = "Protein intake is low. Focus on protein-rich foods in your next meal or add a protein shake.";
        textColor = "text-orange-400";
    } else if (proteinProgress > 1.5) { // Can be high for bulking sometimes, not necessarily bad but worth noting
        message = "Your protein intake is very high! Ensure it's balanced with other macros if not specifically intended.";
        textColor = "text-yellow-400";
    }

    return (
        <div className="p-4 bg-gray-700/50 rounded-lg text-center mt-6">
            <p className={`font-semibold ${textColor}`}>{message}</p>
        </div>
    );
};


const NutritionDashboard: React.FC<NutritionDashboardProps> = ({ profile, dailyLog, onLogMeal }) => {
    const goals: NutritionGoals | null = useMemo(() => calculateNutritionGoals(profile), [profile]);

    const currentIntake: DailyIntakeSummary = useMemo(() => { // Explicitly type currentIntake
        return dailyLog.reduce((acc, meal) => ({
            calories: acc.calories + meal.calories,
            protein: acc.protein + meal.protein,
            carbs: acc.carbs + meal.carbs,
            fat: acc.fat + meal.fat,
        }), { calories: 0, protein: 0, carbs: 0, fat: 0 });
    }, [dailyLog]);

    if (!goals) {
        return (
            <div className="text-center my-16">
                 <h2 className="text-3xl font-bold text-white mb-4">Nutrition Goals</h2>
                 <p className="text-gray-400">Please ensure your profile (age, height, weight, gender) is filled out to calculate your nutrition goals.</p>
            </div>
        )
    }

    return (
        <div className="my-12">
            <h2 className="text-4xl font-bold text-center mb-4">Your Daily Nutrition Dashboard</h2>
            <p className="text-center text-gray-400 max-w-2xl mx-auto mb-10">
                Based on your profile and goal of <span className="font-semibold text-cyan-400">{profile.goal}</span>, here are your targets. Log your meals below to track your progress.
            </p>

            <div className="max-w-6xl mx-auto bg-gray-800/50 p-6 rounded-xl shadow-lg">
                <h3 className="text-2xl font-bold text-white mb-4">Today's Intake</h3>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
                     <ProgressBar label="Calories" value={currentIntake.calories} max={goals.calorieGoal} color="bg-cyan-500" />
                     <ProgressBar label="Protein" value={currentIntake.protein} max={goals.proteinGoal} color="bg-red-500" />
                     <ProgressBar label="Carbs" value={currentIntake.carbs} max={goals.carbGoal} color="bg-yellow-500" />
                     <ProgressBar label="Fat" value={currentIntake.fat} max={goals.fatGoal} color="bg-green-500" />
                 </div>
                 <NutritionFeedback currentIntake={currentIntake} goals={goals} />
            </div>

             <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
                <div>
                    <MealLogger onLogMeal={onLogMeal} />
                    <FoodEquivalents proteinGoal={goals.proteinGoal} />
                </div>
                <div className="bg-gray-800/50 p-6 rounded-xl">
                    <h3 className="text-xl font-bold text-white mb-4">Logged Meals</h3>
                    {dailyLog.length === 0 ? (
                        <p className="text-center text-gray-400 py-8">No meals logged yet today.</p>
                    ) : (
                        <ul className="space-y-3 max-h-96 overflow-y-auto pr-2">
                            {dailyLog.map(meal => (
                                <li key={meal.id} className="bg-gray-700/50 p-3 rounded-md">
                                    <p className="font-bold text-white">{meal.name}</p>
                                    <p className="text-xs font-mono text-gray-300">
                                        {meal.calories} kcal · P: {meal.protein}g · C: {meal.carbs}g · F: {meal.fat}g
                                    </p>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
             </div>

             <div className="text-center mt-12 text-sm text-gray-500 max-w-2xl mx-auto">
                <p><strong>Disclaimer:</strong> These are estimated values. For precise nutritional advice, please consult a registered dietitian or healthcare professional. Consistency is more important than hitting these numbers perfectly every single day.</p>
            </div>
        </div>
    );
};

export default NutritionDashboard;