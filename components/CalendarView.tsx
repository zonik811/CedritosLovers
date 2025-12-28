'use client';

import { useState } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from 'lucide-react';
import type { SeniorActivity } from '@/lib/types';

interface CalendarViewProps {
    activities: SeniorActivity[];
    onActivityClick: (activity: SeniorActivity) => void;
}

export default function CalendarView({ activities, onActivityClick }: CalendarViewProps) {
    const [currentDate, setCurrentDate] = useState(new Date());

    const monthNames = [
        'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
        'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
    ];

    const dayNames = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

    function getDaysInMonth(date: Date) {
        const year = date.getFullYear();
        const month = date.getMonth();
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const daysInMonth = lastDay.getDate();
        const startingDayOfWeek = firstDay.getDay();

        return { daysInMonth, startingDayOfWeek };
    }

    function getActivitiesForDate(date: Date) {
        return activities.filter(activity => {
            const activityDate = new Date(activity.activityDate);
            return (
                activityDate.getFullYear() === date.getFullYear() &&
                activityDate.getMonth() === date.getMonth() &&
                activityDate.getDate() === date.getDate()
            );
        });
    }

    function previousMonth() {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
    }

    function nextMonth() {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));
    }

    function goToToday() {
        setCurrentDate(new Date());
    }

    const { daysInMonth, startingDayOfWeek } = getDaysInMonth(currentDate);
    const today = new Date();

    // Generate calendar cells
    const calendarCells = [];

    // Empty cells before month starts
    for (let i = 0; i < startingDayOfWeek; i++) {
        calendarCells.push(<div key={`empty-${i}`} className="min-h-32 bg-gray-50" />);
    }

    // Days of the month
    for (let day = 1; day <= daysInMonth; day++) {
        const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
        const dayActivities = getActivitiesForDate(date);
        const isToday =
            date.getFullYear() === today.getFullYear() &&
            date.getMonth() === today.getMonth() &&
            date.getDate() === today.getDate();

        calendarCells.push(
            <div
                key={day}
                className={`min-h-32 border-r border-b border-gray-200 p-2 ${isToday ? 'bg-emerald-50' : 'bg-white'
                    } hover:bg-gray-50 transition-colors`}
            >
                <div className={`text-sm font-semibold mb-2 ${isToday ? 'text-emerald-600' : 'text-gray-700'
                    }`}>
                    {day}
                </div>
                <div className="space-y-1">
                    {dayActivities.map(activity => (
                        <button
                            key={activity.$id}
                            onClick={() => onActivityClick(activity)}
                            className="w-full text-left p-2 bg-emerald-100 hover:bg-emerald-200 rounded text-xs transition-colors"
                        >
                            <div className="font-semibold text-emerald-900 truncate">
                                {new Date(activity.activityDate).toLocaleTimeString('es-ES', {
                                    hour: '2-digit',
                                    minute: '2-digit'
                                })}
                            </div>
                            <div className="text-emerald-800 truncate">
                                {activity.title}
                            </div>
                        </button>
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
            {/* Calendar Header */}
            <div className="bg-gradient-to-r from-emerald-600 to-teal-600 p-6 text-white">
                <div className="flex items-center justify-between mb-4">
                    <button
                        onClick={previousMonth}
                        className="p-2 hover:bg-white hover:bg-opacity-20 rounded-lg transition-colors"
                    >
                        <ChevronLeft size={24} />
                    </button>

                    <h2 className="text-2xl font-bold flex items-center gap-2">
                        <CalendarIcon size={28} />
                        {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
                    </h2>

                    <button
                        onClick={nextMonth}
                        className="p-2 hover:bg-white hover:bg-opacity-20 rounded-lg transition-colors"
                    >
                        <ChevronRight size={24} />
                    </button>
                </div>

                <button
                    onClick={goToToday}
                    className="px-4 py-2 bg-white bg-opacity-20 hover:bg-opacity-30 rounded-lg text-sm font-medium transition-colors"
                >
                    Ir a Hoy
                </button>
            </div>

            {/* Day Names */}
            <div className="grid grid-cols-7 bg-gray-100 border-b border-gray-200">
                {dayNames.map(day => (
                    <div
                        key={day}
                        className="p-3 text-center text-sm font-semibold text-gray-700 border-r border-gray-200 last:border-r-0"
                    >
                        {day}
                    </div>
                ))}
            </div>

            {/* Calendar Grid */}
            <div className="grid grid-cols-7">
                {calendarCells}
            </div>
        </div>
    );
}
