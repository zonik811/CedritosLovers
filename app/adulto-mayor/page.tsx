'use client';

import { useEffect, useState } from 'react';
import { getSeniorActivities, getSeniorFriendlyVendors } from '@/lib/api';
import type { SeniorActivity, Vendor } from '@/lib/types';
import Link from 'next/link';
import { Clock, MapPin, Users, Phone, Calendar, Star, List, CalendarDays } from 'lucide-react';
import ActivityDetailModal from '@/components/ActivityDetailModal';
import CalendarView from '@/components/CalendarView';

export default function AdultoMayorPage() {
    const [activities, setActivities] = useState<SeniorActivity[]>([]);
    const [vendors, setVendors] = useState<Vendor[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedActivity, setSelectedActivity] = useState<SeniorActivity | null>(null);
    const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');

    useEffect(() => {
        loadData();
    }, []);

    async function loadData() {
        try {
            const [activitiesData, vendorsData] = await Promise.all([
                getSeniorActivities(),
                getSeniorFriendlyVendors()
            ]);
            setActivities(activitiesData.slice(0, 6)); // Primeras 6 actividades
            setVendors(vendorsData);
        } catch (error) {
            console.error('Error loading data:', error);
        } finally {
            setLoading(false);
        }
    }

    function formatDate(dateString: string) {
        const date = new Date(dateString);
        return new Intl.DateTimeFormat('es-ES', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        }).format(date);
    }

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Cargando...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-b from-emerald-50 to-white dark:from-gray-900 dark:to-gray-800">
            {/* Hero Section */}
            <div className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white py-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <Users className="mx-auto mb-6" size={64} />
                    <h1 className="text-5xl font-bold mb-4">Adulto Mayor</h1>
                    <p className="text-xl text-emerald-100 max-w-2xl mx-auto">
                        Actividades, servicios y programas especiales para nuestra comunidad de adultos mayores en Novaterra
                    </p>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                {/* Sección de Actividades */}
                <section className="mb-16">
                    <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
                        <div>
                            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Próximas Actividades</h2>
                            <p className="text-gray-600 dark:text-gray-400">Participa en nuestras actividades programadas</p>
                        </div>

                        {/* View Toggle */}
                        <div className="flex gap-2 bg-gray-100 p-1 rounded-lg">
                            <button
                                onClick={() => setViewMode('list')}
                                className={`px-4 py-2 rounded-md flex items-center gap-2 transition-colors ${viewMode === 'list'
                                    ? 'bg-white text-emerald-600 shadow-sm'
                                    : 'text-gray-600 hover:text-gray-900'
                                    }`}
                            >
                                <List size={20} />
                                Lista
                            </button>
                            <button
                                onClick={() => setViewMode('calendar')}
                                className={`px-4 py-2 rounded-md flex items-center gap-2 transition-colors ${viewMode === 'calendar'
                                    ? 'bg-white text-emerald-600 shadow-sm'
                                    : 'text-gray-600 hover:text-gray-900'
                                    }`}
                            >
                                <CalendarDays size={20} />
                                Calendario
                            </button>
                        </div>
                    </div>

                    {activities.length > 0 ? (
                        viewMode === 'list' ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {activities.map(activity => (
                                    <div
                                        key={activity.$id}
                                        onClick={() => setSelectedActivity(activity)}
                                        className="bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-all duration-300 cursor-pointer hover:-translate-y-1"
                                    >
                                        {activity.image && (
                                            <div className="h-48 overflow-hidden">
                                                <img
                                                    src={activity.image}
                                                    alt={activity.title}
                                                    className="w-full h-full object-cover"
                                                />
                                            </div>
                                        )}
                                        <div className="p-6">
                                            <h3 className="text-xl font-bold text-gray-900 mb-3">
                                                {activity.title}
                                            </h3>
                                            <p className="text-gray-600 mb-4 line-clamp-2">
                                                {activity.description}
                                            </p>
                                            <div className="space-y-2 text-sm">
                                                <div className="flex items-center text-gray-700">
                                                    <Clock className="mr-2 flex-shrink-0" size={16} />
                                                    <span className="truncate">{formatDate(activity.activityDate)}</span>
                                                </div>
                                                {activity.location && (
                                                    <div className="flex items-center text-gray-700">
                                                        <MapPin className="mr-2 flex-shrink-0" size={16} />
                                                        <span className="truncate">{activity.location}</span>
                                                    </div>
                                                )}
                                                {activity.contactInfo && (
                                                    <div className="flex items-center text-gray-700">
                                                        <Phone className="mr-2 flex-shrink-0" size={16} />
                                                        <span className="truncate">{activity.contactInfo}</span>
                                                    </div>
                                                )}
                                            </div>
                                            {activity.responsibleName && (
                                                <div className="mt-4 pt-4 border-t border-gray-200">
                                                    <p className="text-sm text-gray-600">
                                                        <span className="font-semibold">Responsable:</span> {activity.responsibleName}
                                                    </p>
                                                </div>
                                            )}
                                            <div className="mt-4 text-emerald-600 font-medium text-sm">
                                                Click para ver detalles →
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <CalendarView
                                activities={activities}
                                onActivityClick={(activity) => setSelectedActivity(activity)}
                            />
                        )
                    ) : (
                        <div className="bg-white rounded-xl shadow-md p-12 text-center">
                            <Calendar className="mx-auto mb-4 text-gray-400" size={48} />
                            <h3 className="text-xl font-semibold text-gray-900 mb-2">
                                No hay actividades programadas
                            </h3>
                            <p className="text-gray-600">
                                Próximamente publicaremos nuevas actividades para nuestra comunidad
                            </p>
                        </div>
                    )}
                </section>

                {/* Sección de Servicios */}
                <section>
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h2 className="text-3xl font-bold text-gray-900 mb-2">Servicios Especiales</h2>
                            <p className="text-gray-600">Servicios recomendados para adultos mayores</p>
                        </div>
                        <Star className="text-emerald-600" size={40} />
                    </div>

                    {vendors.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {vendors.map(vendor => (
                                <Link
                                    key={vendor.$id}
                                    href={`/vendor/${vendor.$id}`}
                                    className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
                                >
                                    {vendor.coverImage && (
                                        <div className="h-40 overflow-hidden">
                                            <img
                                                src={vendor.coverImage}
                                                alt={vendor.name}
                                                className="w-full h-full object-cover"
                                            />
                                        </div>
                                    )}
                                    <div className="p-6">
                                        <div className="flex items-start justify-between mb-3">
                                            {vendor.logo ? (
                                                <img
                                                    src={vendor.logo}
                                                    alt={vendor.name}
                                                    className="w-16 h-16 rounded-lg object-cover border-2 border-gray-200"
                                                />
                                            ) : (
                                                <div className="w-16 h-16 rounded-lg bg-emerald-100 flex items-center justify-center">
                                                    <span className="text-2xl font-bold text-emerald-600">
                                                        {vendor.name[0]}
                                                    </span>
                                                </div>
                                            )}
                                            <div className="flex items-center bg-emerald-50 px-3 py-1 rounded-full">
                                                <Star className="text-emerald-600 mr-1" size={16} fill="currentColor" />
                                                <span className="font-semibold text-emerald-700">{vendor.averageRating.toFixed(1)}</span>
                                            </div>
                                        </div>
                                        <h3 className="text-xl font-bold text-gray-900 mb-2">
                                            {vendor.name}
                                        </h3>
                                        <p className="text-gray-600 text-sm line-clamp-2 mb-3">
                                            {vendor.description}
                                        </p>
                                        {vendor.address && (
                                            <div className="flex items-center text-sm text-gray-500 mb-2">
                                                <MapPin className="mr-2 flex-shrink-0" size={14} />
                                                <span className="truncate">{vendor.address}</span>
                                            </div>
                                        )}
                                        {vendor.contactType === 'whatsapp' && vendor.whatsappNumber && (
                                            <div className="flex items-center text-sm text-gray-500">
                                                <Phone className="mr-2 flex-shrink-0" size={14} />
                                                <span className="truncate">{vendor.whatsappNumber}</span>
                                            </div>
                                        )}
                                        <div className="mt-4 text-emerald-600 font-medium text-sm">
                                            Ver más detalles →
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    ) : (
                        <div className="bg-white rounded-xl shadow-md p-12 text-center">
                            <Star className="mx-auto mb-4 text-gray-400" size={48} />
                            <h3 className="text-xl font-semibold text-gray-900 mb-2">
                                No hay servicios disponibles
                            </h3>
                            <p className="text-gray-600">
                                Próximamente agregaremos servicios especializados para nuestra comunidad
                            </p>
                        </div>
                    )}
                </section>
            </div>

            {/* Activity Detail Modal */}
            {selectedActivity && (
                <ActivityDetailModal
                    activity={selectedActivity}
                    onClose={() => setSelectedActivity(null)}
                />
            )}
        </div>
    );
}
