import React from 'react';
import type { UserProfile } from '../types';
import { GENDER_OPTIONS, EXPERIENCE_OPTIONS, GOAL_OPTIONS, FREQUENCY_OPTIONS } from '../constants';

interface UserProfileFormProps {
  profile: UserProfile;
  setProfile: React.Dispatch<React.SetStateAction<UserProfile>>;
  onSubmit: () => void;
  isLoading: boolean;
}

const UserProfileForm: React.FC<UserProfileFormProps> = ({ profile, setProfile, onSubmit, isLoading }) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    const numericFields: Array<keyof UserProfile> = ['age', 'height', 'weight'];

    if (numericFields.includes(name as keyof UserProfile)) {
      // Directly parse the string value to avoid potential issues with `valueAsNumber`.
      // This ensures that multi-digit numbers can be typed and the field can be cleared.
      const num = parseInt(value, 10);
      setProfile(prev => ({ 
          ...prev, 
          // If parsing results in NaN (e.g., for an empty string), store an empty string.
          // Otherwise, store the parsed number.
          [name]: isNaN(num) ? '' : num 
      }));
    } else if (name === 'frequency') {
      setProfile(prev => ({ ...prev, [name]: parseInt(value, 10) }));
    } else {
      setProfile(prev => ({ ...prev, [name]: value }));
    }
  };

  const InputField: React.FC<{ label: string; name: keyof UserProfile; value: number | ''; unit: string; }> = ({ label, name, value, unit }) => (
    <div className="flex flex-col">
      <label htmlFor={name} className="mb-2 font-semibold text-gray-300">{label}</label>
      <div className="flex items-center bg-gray-700 rounded-lg">
        <input
          type="number" // Changed to type="number" to leverage native browser numeric input behavior
          id={name}
          name={name}
          value={value}
          onChange={handleChange}
          className="w-full bg-transparent p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500"
          placeholder="0"
          min="0" // Added min attribute for number input
        />
        <span className="pr-4 text-gray-400">{unit}</span>
      </div>
    </div>
  );

  const SelectField: React.FC<{ label: string; name: keyof UserProfile; value: string | number; options: (string | number)[]; }> = ({ label, name, value, options }) => (
    <div className="flex flex-col">
      <label htmlFor={name} className="mb-2 font-semibold text-gray-300">{label}</label>
      <select
        id={name}
        name={name}
        value={value}
        onChange={handleChange}
        className="bg-gray-700 p-3 rounded-lg appearance-none focus:outline-none focus:ring-2 focus:ring-cyan-500 cursor-pointer"
      >
        {options.map(option => <option key={option} value={option}>{name === 'frequency' ? `${option} days/week` : option}</option>)}
      </select>
    </div>
  );

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit(); }} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <InputField label="Age" name="age" value={profile.age} unit="yrs" />
        <InputField label="Height" name="height" value={profile.height} unit="cm" />
        <InputField label="Weight" name="weight" value={profile.weight} unit="kg" />
        <SelectField label="Gender" name="gender" value={profile.gender} options={GENDER_OPTIONS} />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <SelectField label="Experience" name="experience" value={profile.experience} options={EXPERIENCE_OPTIONS} />
        <SelectField label="Primary Goal" name="goal" value={profile.goal} options={GOAL_OPTIONS} />
        <SelectField label="Frequency" name="frequency" value={profile.frequency} options={FREQUENCY_OPTIONS} />
      </div>
      <div className="pt-4 text-center">
        <button
          type="submit"
          disabled={isLoading}
          className="w-full md:w-auto bg-cyan-500 hover:bg-cyan-600 disabled:bg-cyan-800 disabled:cursor-not-allowed text-white font-bold py-3 px-12 rounded-full transition-all duration-300 ease-in-out transform hover:scale-105 shadow-lg shadow-cyan-500/30"
        >
          {isLoading ? 'Generating...' : 'Generate My Plan'}
        </button>
      </div>
    </form>
  );
};

export default UserProfileForm;