import React, { useState, useCallback } from 'react';
import { UserProfile, WorkoutPlan, TrainingGoal, TrainingExperience, DailyWorkout, WorkoutSession, TrackedExercise, SetEntry, Meal } from './types';
import { generateWorkoutPlan } from './services/geminiService';
import Header from './components/Header';
import UserProfileForm from './components/UserProfileForm';
import WorkoutPlanDisplay from './components/WorkoutPlanDisplay';
import LoadingSpinner from './components/LoadingSpinner';
import ErrorMessage from './components/ErrorMessage';
import HeroSection from './components/HeroSection';
import WorkoutSessionTracker from './components/WorkoutSessionTracker';
import WorkoutHistoryDisplay from './components/WorkoutHistoryDisplay';
import CalendarView from './components/CalendarView';
import ViewToggle from './components/ViewToggle';
import StatsDashboard from './components/StatsDashboard';
import NutritionDashboard from './components/NutritionDashboard';

const App: React.FC = () => {
  const [userProfile, setUserProfile] = useState<UserProfile>({
    age: 30,
    gender: 'Male',
    height: 175,
    weight: 75,
    experience: TrainingExperience.INTERMEDIATE,
    goal: TrainingGoal.BULKING,
    frequency: 4,
  });
  const [workoutPlan, setWorkoutPlan] = useState<WorkoutPlan | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [session, setSession] = useState<WorkoutSession | null>(null);
  const [workoutHistory, setWorkoutHistory] = useState<WorkoutSession[]>([]);
  const [activeView, setActiveView] = useState<'plan' | 'calendar' | 'stats' | 'nutrition'>('plan');
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [dailyLog, setDailyLog] = useState<Meal[]>([]);


  const handleGeneratePlan = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    setWorkoutPlan(null);
    setSession(null);
    setWorkoutHistory([]);
    setSelectedDate(null);
    setActiveView('plan');
    try {
      const profileToSend = {
        ...userProfile,
        // Ensure numeric fields are sent as numbers, defaulting if empty string
        age: Number(userProfile.age) || 30,
        height: Number(userProfile.height) || 175,
        weight: Number(userProfile.weight) || 75,
        frequency: Number(userProfile.frequency) || 4,
      };
      const plan = await generateWorkoutPlan(profileToSend);
      setWorkoutPlan(plan);
    } catch (err) {
      console.error(err);
      setError('Failed to generate workout plan. The model might be overloaded. Please try again in a moment.');
    } finally {
      setIsLoading(false);
    }
  }, [userProfile]);

  const handleStartWorkout = useCallback((dailyWorkout: DailyWorkout) => {
    const sessionExercises: TrackedExercise[] = dailyWorkout.exercises.map((exercise, exerciseIndex) => {
      const setCount = parseInt(exercise.sets.split('-')[0], 10) || 3;
      const initialSets: SetEntry[] = Array.from({ length: setCount }, (_, i) => ({
          id: `${exerciseIndex}-${i}`,
          weight: 0,
          reps: 0,
          completed: false,
      }));

      return {
          ...exercise,
          loggedSets: initialSets,
          rpe: '',
          exerciseNotes: exercise.notes || '',
      };
    });

    setSession({
        id: new Date().toISOString(),
        day: dailyWorkout.day,
        focus: dailyWorkout.focus,
        exercises: sessionExercises,
        date: new Date().toISOString(),
    });
  }, []);
  
  const handleFinishWorkout = useCallback((finishedSession: WorkoutSession) => {
    setWorkoutHistory(prevHistory => [finishedSession, ...prevHistory]);
    setSession(null);
    setActiveView('calendar');
  }, []);

  const handleDateSelect = useCallback((date: string | null) => {
      setSelectedDate(date);
  }, []);

  const handleLogMeal = useCallback((meal: Omit<Meal, 'id'>) => {
    const newMeal = { ...meal, id: new Date().toISOString() };
    setDailyLog(prevLog => [...prevLog, newMeal]);
  }, []);


  const filteredHistory = selectedDate 
    ? workoutHistory.filter(s => new Date(s.date).toISOString().split('T')[0] === selectedDate)
    : workoutHistory;

  if (session) {
    return (
      <div className="min-h-screen bg-gray-900 text-white font-sans">
        <Header />
        <WorkoutSessionTracker
            session={session}
            onFinishWorkout={handleFinishWorkout}
        />
         <footer className="text-center py-6 text-gray-500">
            <p>Powered by Gemini API</p>
        </footer>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white font-sans">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <HeroSection />

        <div className="bg-gray-800 rounded-2xl shadow-2xl p-6 md:p-10 my-10">
          <h2 className="text-3xl font-bold text-center text-cyan-400 mb-8">Create Your Personalized Plan</h2>
          <UserProfileForm
            profile={userProfile}
            setProfile={setUserProfile}
            onSubmit={handleGeneratePlan}
            isLoading={isLoading}
          />
        </div>

        {isLoading && <LoadingSpinner />}
        {error && <ErrorMessage message={error} />}
        
        {workoutPlan && (
          <>
            <ViewToggle activeView={activeView} setActiveView={setActiveView} />
            {activeView === 'plan' && (
              <WorkoutPlanDisplay plan={workoutPlan} onStartWorkout={handleStartWorkout} />
            )}
            {activeView === 'calendar' && (
              <div>
                <CalendarView 
                  history={workoutHistory} 
                  selectedDate={selectedDate}
                  onDateSelect={handleDateSelect}
                />
                <WorkoutHistoryDisplay 
                  history={filteredHistory}
                  selectedDate={selectedDate}
                  onClearFilter={() => setSelectedDate(null)}
                />
              </div>
            )}
            {activeView === 'stats' && (
              <StatsDashboard history={workoutHistory} profile={userProfile} plan={workoutPlan}/>
            )}
            {activeView === 'nutrition' && (
              <NutritionDashboard 
                profile={userProfile}
                dailyLog={dailyLog}
                onLogMeal={handleLogMeal}
              />
            )}
          </>
        )}
      </main>
      <footer className="text-center py-6 text-gray-500">
        <p>Powered by Gemini API</p>
      </footer>
    </div>
  );
};

export default App;