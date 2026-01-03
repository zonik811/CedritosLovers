'use client';

import { useState } from 'react';
import type { VendorSchedule, VendorScheduleDay } from '@/lib/types';
import { getDayNameES } from '@/lib/vendor-extended-api';
import { Clock, X } from 'lucide-react';

interface VendorScheduleEditorProps {
    schedule: VendorSchedule;
    onChange: (schedule: VendorSchedule) => void;
}

const dayKeys: (keyof VendorSchedule)[] = [
    'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'
];

export default function VendorScheduleEditor({ schedule, onChange }: VendorScheduleEditorProps) {
    const handleDayChange = (day: keyof VendorSchedule, field: keyof VendorScheduleDay, value: string | boolean) => {
        const updatedSchedule = {
            ...schedule,
            [day]: {
                ...schedule[day],
                [field]: value
            }
        };
        onChange(updatedSchedule);
    };

    const toggleClosed = (day: keyof VendorSchedule) => {
        handleDayChange(day, 'closed', !schedule[day].closed);
    };

    return (
        <div className="space-y-4">
            <div className="flex items-center gap-2 mb-4">
                <Clock className="text-emerald-600" size={24} />
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                    Horario de Atención
                </h3>
            </div>

            <div className="space-y-3">
                {dayKeys.map((dayKey) => {
                    const day = schedule[dayKey];
                    return (
                        <div
                            key={dayKey}
                            className="flex items-center gap-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg"
                        >
                            {/* Day Name */}
                            <div className="w-28 font-medium text-gray-900 dark:text-white">
                                {getDayNameES(dayKey)}
                            </div>

                            {/* Closed Toggle */}
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={day.closed}
                                    onChange={() => toggleClosed(dayKey)}
                                    className="w-4 h-4 text-emerald-600 border-gray-300 rounded focus:ring-emerald-500"
                                />
                                <span className="text-sm text-gray-700 dark:text-gray-300">
                                    Cerrado
                                </span>
                            </label>

                            {/* Time Inputs */}
                            {!day.closed && (
                                <div className="flex items-center gap-2 flex-1">
                                    <input
                                        type="time"
                                        value={day.open}
                                        onChange={(e) => handleDayChange(dayKey, 'open', e.target.value)}
                                        className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                                    />
                                    <span className="text-gray-500 dark:text-gray-400">a</span>
                                    <input
                                        type="time"
                                        value={day.close}
                                        onChange={(e) => handleDayChange(dayKey, 'close', e.target.value)}
                                        className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                                    />
                                </div>
                            )}

                            {/* Closed Indicator */}
                            {day.closed && (
                                <div className="flex-1 flex items-center gap-2 text-gray-500 dark:text-gray-400">
                                    <X size={16} />
                                    <span className="text-sm">No labora</span>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
