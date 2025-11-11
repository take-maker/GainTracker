
import React, { useState, useMemo } from 'react';
import type { WorkoutSession } from '../types';
import { getFocusColorClass } from '../utils/colorUtils';

interface CalendarViewProps {
    history: WorkoutSession[];
    selectedDate: string | null;
    onDateSelect: (date: string | null) => void;
}

const CalendarView: React.FC<CalendarViewProps> = ({ history, selectedDate, onDateSelect }) => {
    const [currentDate, setCurrentDate] = useState(new Date());

    const workoutsByDate = useMemo(() => {
        const map = new Map<string, WorkoutSession[]>();
        history.forEach(session => {
            const dateStr = new Date(session.date).toISOString().split('T')[0];
            if (!map.has(dateStr)) {
                map.set(dateStr, []);
            }
            map.get(dateStr)!.push(session);
        });
        return map;
    }, [history]);

    const changeMonth = (offset: number) => {
        setCurrentDate(prevDate => {
            const newDate = new Date(prevDate);
            newDate.setMonth(newDate.getMonth() + offset);
            return newDate;
        });
    };
    
    const handleDayClick = (dateStr: string) => {
        if (workoutsByDate.has(dateStr)) {
            onDateSelect(selectedDate === dateStr ? null : dateStr);
        }
    }

    const renderHeader = () => (
        <div className="flex justify-between items-center mb-4 px-2">
            <button onClick={() => changeMonth(-1)} className="p-2 rounded-full hover:bg-gray-700 transition-colors">&lt;</button>
            <h3 className="text-xl font-bold text-white">
                {currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
            </h3>
            <button onClick={() => changeMonth(1)} className="p-2 rounded-full hover:bg-gray-700 transition-colors">&gt;</button>
        </div>
    );

    const renderDays = () => {
        const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        return (
            <div className="grid grid-cols-7 gap-1 text-center text-xs text-gray-400 font-semibold">
                {daysOfWeek.map(day => <div key={day} className="py-2">{day}</div>)}
            </div>
        );
    };

    const renderCells = () => {
        const monthStart = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
        const monthEnd = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
        const startDate = new Date(monthStart);
        startDate.setDate(startDate.getDate() - monthStart.getDay());
        const endDate = new Date(monthEnd);
        endDate.setDate(endDate.getDate() + (6 - monthEnd.getDay()));

        const cells = [];
        let day = startDate;

        while (day <= endDate) {
            const dateStr = day.toISOString().split('T')[0];
            const workoutsForDay = workoutsByDate.get(dateStr) || [];
            const isCurrentMonth = day.getMonth() === currentDate.getMonth();
            const isToday = new Date().toISOString().split('T')[0] === dateStr;
            const isSelected = selectedDate === dateStr;

            cells.push(
                <div
                    key={dateStr}
                    onClick={() => handleDayClick(dateStr)}
                    className={`relative h-16 rounded-md flex flex-col justify-start items-center p-1 transition-all duration-200
                        ${isCurrentMonth ? 'bg-gray-700/50' : 'bg-gray-800/20 text-gray-500'}
                        ${workoutsByDate.has(dateStr) ? 'cursor-pointer hover:bg-gray-600' : ''}
                        ${isSelected ? 'ring-2 ring-cyan-400' : ''}
                    `}
                >
                    <span className={`text-xs font-semibold ${isToday ? 'bg-cyan-500 text-white rounded-full h-5 w-5 flex items-center justify-center' : ''}`}>
                        {day.getDate()}
                    </span>
                    <div className="flex flex-wrap justify-center mt-1 gap-1">
                         {workoutsForDay.map((session, index) => (
                             <div key={index} title={session.focus} className={`h-2 w-2 rounded-full ${getFocusColorClass(session.focus)}`}></div>
                         ))}
                    </div>
                </div>
            );
            const nextDay = new Date(day);
            nextDay.setDate(day.getDate() + 1);
            day = nextDay;
        }

        return <div className="grid grid-cols-7 gap-1">{cells}</div>;
    };

    return (
        <div className="my-12 max-w-4xl mx-auto bg-gray-800 p-4 rounded-lg shadow-lg">
            <h2 className="text-3xl font-bold text-center text-white mb-6">Workout Calendar</h2>
            {renderHeader()}
            {renderDays()}
            {renderCells()}
        </div>
    );
};

export default CalendarView;
