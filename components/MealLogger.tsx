
import React, { useState } from 'react';
import type { Meal } from '../types';

interface MealLoggerProps {
    onLogMeal: (meal: Omit<Meal, 'id'>) => void;
}

const MealLogger: React.FC<MealLoggerProps> = ({ onLogMeal }) => {
    const [mealName, setMealName] = useState('');
    const [calories, setCalories] = useState<number | ''>('');
    const [protein, setProtein] = useState<number | ''>('');
    const [carbs, setCarbs] = useState<number | ''>('');
    const [fat, setFat] = useState<number | ''>('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!mealName || calories === '' || protein === '' || carbs === '' || fat === '') {
            alert('Please fill out all fields.');
            return;
        }
        onLogMeal({ name: mealName, calories, protein, carbs, fat });
        // Reset form
        setMealName('');
        setCalories('');
        setProtein('');
        setCarbs('');
        setFat('');
    };
    
    const handleNumericInput = (setter: React.Dispatch<React.SetStateAction<number | ''>>) => (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        if (value === '' || /^[0-9]+$/.test(value)) {
            setter(value === '' ? '' : parseInt(value, 10));
        }
    }

    return (
        <div className="bg-gray-800/50 p-6 rounded-xl">
            <h3 className="text-xl font-bold text-white mb-4">Log Your Meal</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
                <input
                    type="text"
                    value={mealName}
                    onChange={(e) => setMealName(e.target.value)}
                    placeholder="Meal Name (e.g., Lunch)"
                    className="w-full bg-gray-700 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
                <div className="grid grid-cols-2 gap-4">
                     <input type="text" inputMode="numeric" value={calories} onChange={handleNumericInput(setCalories)} placeholder="Calories" className="w-full bg-gray-700 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500" />
                     <input type="text" inputMode="numeric" value={protein} onChange={handleNumericInput(setProtein)} placeholder="Protein (g)" className="w-full bg-gray-700 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500" />
                     <input type="text" inputMode="numeric" value={carbs} onChange={handleNumericInput(setCarbs)} placeholder="Carbs (g)" className="w-full bg-gray-700 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500" />
                     <input type="text" inputMode="numeric" value={fat} onChange={handleNumericInput(setFat)} placeholder="Fat (g)" className="w-full bg-gray-700 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500" />
                </div>
                <button type="submit" className="w-full bg-cyan-500 hover:bg-cyan-600 text-white font-bold py-3 px-4 rounded-lg transition-all duration-300">
                    Add Meal
                </button>
            </form>
        </div>
    );
};

export default MealLogger;