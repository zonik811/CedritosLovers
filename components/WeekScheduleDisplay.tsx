'use client';

import type { VendorSchedule } from '@/lib/types';
import { getDayNameES } from '@/lib/vendor-extended-api';
import { Clock, X } from 'lucide-react';

interface WeekScheduleDisplayProps {
    schedule: VendorSchedule;
    compact?: boolean;
}

const dayKeys: (keyof VendorSchedule)[] = [
    'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'
];

export default function WeekScheduleDisplay({ schedule, compact = false }: WeekScheduleDisplayProps) {
    if (compact) {
        // Compact view - show only today or next open day
        const today = new Date().getDay(); // 0 = Sunday, 1 = Monday...
        const dayIndex = today === 0 ? 6 : today - 1; // Convert to our 0-based week (Monday = 0)
        const todayKey = dayKeys[dayIndex];
        const todaySchedule = schedule[todayKey];

        return (
            <div className="flex items-center gap-2 text-sm">
                <Clock size={16} className="text-emerald-600" />
                {todaySchedule.closed ? (
                    <span className="text-gray-500 dark:text-gray-400">Cerrado hoy</span>
                ) : (
                    <span className="text-gray-900 dark:text-white">
                        Hoy: {todaySchedule.open} - {todaySchedule.close}
                    </span>
                )}
            </div>
        );
    }

    return (
        <div className="space-y-2">
            {dayKeys.map((dayKey) => {
                const day = schedule[dayKey];
                return (
                    <div
                        key={dayKey}
                        className="flex items-center justify-between py-2 px-3 bg-gray-50 dark:bg-gray-800 rounded-lg"
                    >
                        <span className="font-medium text-gray-900 dark:text-white w-28">
                            {getDayNameES(dayKey)}
                        </span>
                        {day.closed ? (
                            <span className="flex items-center gap-1 text-gray-500 dark:text-gray-400 text-sm">
                                <X size={14} />
                                Cerrado
                            </span>
                        ) : (
                            <span className="text-gray-700 dark:text-gray-300 text-sm">
                                {day.open} - {day.close}
                            </span>
                        )}
                    </div>
                );
            })}
        </div>
    );
}
