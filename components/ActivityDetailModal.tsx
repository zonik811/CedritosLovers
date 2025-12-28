'use client';

import { X, Calendar, MapPin, User, Phone, Clock } from 'lucide-react';
import type { SeniorActivity } from '@/lib/types';

interface ActivityDetailModalProps {
    activity: SeniorActivity;
    onClose: () => void;
}

export default function ActivityDetailModal({ activity, onClose }: ActivityDetailModalProps) {
    function formatDate(dateString: string) {
        const date = new Date(dateString);
        return new Intl.DateTimeFormat('es-ES', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        }).format(date);
    }

    function formatTime(dateString: string) {
        const date = new Date(dateString);
        return new Intl.DateTimeFormat('es-ES', {
            hour: '2-digit',
            minute: '2-digit'
        }).format(date);
    }

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={onClose}>
            <div
                className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header with image or gradient */}
                <div className="relative h-64">
                    {activity.image ? (
                        <img
                            src={activity.image}
                            alt={activity.title}
                            className="w-full h-full object-cover rounded-t-xl"
                        />
                    ) : (
                        <div className="w-full h-full bg-gradient-to-br from-emerald-400 to-teal-600 rounded-t-xl flex items-center justify-center">
                            <Calendar size={80} className="text-white opacity-50" />
                        </div>
                    )}
                    <button
                        onClick={onClose}
                        className="absolute top-4 right-4 bg-white text-gray-700 p-2 rounded-full shadow-lg hover:bg-gray-100 transition-colors"
                    >
                        <X size={24} />
                    </button>
                </div>

                {/* Content */}
                <div className="p-8">
                    <h2 className="text-3xl font-bold text-gray-900 mb-4">
                        {activity.title}
                    </h2>

                    <p className="text-gray-700 text-lg mb-6 leading-relaxed">
                        {activity.description}
                    </p>

                    {/* Details Grid */}
                    <div className="space-y-4 mb-6">
                        <div className="flex items-start gap-4 p-4 bg-emerald-50 rounded-lg">
                            <Calendar className="text-emerald-600 flex-shrink-0 mt-1" size={24} />
                            <div>
                                <h3 className="font-semibold text-gray-900 mb-1">Fecha</h3>
                                <p className="text-gray-700">{formatDate(activity.activityDate)}</p>
                            </div>
                        </div>

                        <div className="flex items-start gap-4 p-4 bg-blue-50 rounded-lg">
                            <Clock className="text-blue-600 flex-shrink-0 mt-1" size={24} />
                            <div>
                                <h3 className="font-semibold text-gray-900 mb-1">Hora</h3>
                                <p className="text-gray-700">{formatTime(activity.activityDate)}</p>
                            </div>
                        </div>

                        {activity.location && (
                            <div className="flex items-start gap-4 p-4 bg-purple-50 rounded-lg">
                                <MapPin className="text-purple-600 flex-shrink-0 mt-1" size={24} />
                                <div>
                                    <h3 className="font-semibold text-gray-900 mb-1">Lugar</h3>
                                    <p className="text-gray-700">{activity.location}</p>
                                </div>
                            </div>
                        )}

                        {activity.responsibleName && (
                            <div className="flex items-start gap-4 p-4 bg-orange-50 rounded-lg">
                                <User className="text-orange-600 flex-shrink-0 mt-1" size={24} />
                                <div>
                                    <h3 className="font-semibold text-gray-900 mb-1">Responsable</h3>
                                    <p className="text-gray-700">{activity.responsibleName}</p>
                                </div>
                            </div>
                        )}

                        {activity.contactInfo && (
                            <div className="flex items-start gap-4 p-4 bg-pink-50 rounded-lg">
                                <Phone className="text-pink-600 flex-shrink-0 mt-1" size={24} />
                                <div>
                                    <h3 className="font-semibold text-gray-900 mb-1">Contacto</h3>
                                    <p className="text-gray-700">{activity.contactInfo}</p>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Footer Button */}
                    <button
                        onClick={onClose}
                        className="w-full py-3 bg-emerald-600 text-white rounded-lg font-semibold hover:bg-emerald-700 transition-colors"
                    >
                        Cerrar
                    </button>
                </div>
            </div>
        </div>
    );
}
