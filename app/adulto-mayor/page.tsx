'use client';

import { useEffect, useState, useMemo } from 'react';
import { getSeniorActivities, getSeniorFriendlyVendors, getCategories } from '@/lib/api';
import { getVendorExtendedInfo } from '@/lib/vendor-extended-api';
import type { SeniorActivity, Vendor, Category } from '@/lib/types';
import Link from 'next/link';
import { Clock, MapPin, Users, Phone, Calendar, Star, List, CalendarDays, Filter } from 'lucide-react';
import ActivityDetailModal from '@/components/ActivityDetailModal';
import CalendarView from '@/components/CalendarView';
import VendorCard from '@/components/VendorCard';

export default function AdultoMayorPage() {
    const [activities, setActivities] = useState<SeniorActivity[]>([]);
    const [vendors, setVendors] = useState<Vendor[]>([]);
    const [categoriesData, setCategoriesData] = useState<Category[]>([]);
    const [categoryMap, setCategoryMap] = useState<Record<string, string>>({});
    const [loading, setLoading] = useState(true);
    const [selectedActivity, setSelectedActivity] = useState<SeniorActivity | null>(null);
    const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');

    // New State for Filters & Extended Info
    const [deliveryMap, setDeliveryMap] = useState<Record<string, boolean>>({});
    const [selectedCategory, setSelectedCategory] = useState<string>('all');

    useEffect(() => {
        loadData();
    }, []);

    async function loadData() {
        try {
            const [activitiesData, vendorsData, catsData] = await Promise.all([
                getSeniorActivities(),
                getSeniorFriendlyVendors(),
                getCategories()
            ]);
            setActivities(activitiesData.slice(0, 6)); // Primeras 6 actividades
            setVendors(vendorsData);
            setCategoriesData(catsData);

            // Create category map
            const catMap: Record<string, string> = {};
            catsData.forEach(cat => {
                catMap[cat.$id] = cat.name;
            });
            setCategoryMap(catMap);

            // Load extended info for badges
            const deliveryPromises = vendorsData.map(async (vendor) => {
                const extended = await getVendorExtendedInfo(vendor.$id);
                return { vendorId: vendor.$id, hasDelivery: extended?.hasDelivery || false };
            });
            const deliveryResults = await Promise.all(deliveryPromises);
            const deliveryMapData: Record<string, boolean> = {};
            deliveryResults.forEach(result => {
                deliveryMapData[result.vendorId] = result.hasDelivery;
            });
            setDeliveryMap(deliveryMapData);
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

    // Extract unique categories from vendors
    const availableCategories = useMemo(() => {
        const cats = new Set(vendors.map(v => categoryMap[v.categoryId]).filter(Boolean));
        return Array.from(cats);
    }, [vendors, categoryMap]);

    // Filter vendors
    const filteredVendors = vendors.filter(v =>
        selectedCategory === 'all' || categoryMap[v.categoryId] === selectedCategory
    );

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
                        <>
                            {/* Filters */}
                            {availableCategories.length > 0 && (
                                <div className="flex flex-wrap gap-2 mb-8 animate-fade-in">
                                    <button
                                        onClick={() => setSelectedCategory('all')}
                                        className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${selectedCategory === 'all'
                                            ? 'bg-emerald-600 text-white'
                                            : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                                            }`}
                                    >
                                        Todos
                                    </button>
                                    {availableCategories.map(cat => (
                                        <button
                                            key={cat}
                                            onClick={() => setSelectedCategory(cat)}
                                            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${selectedCategory === cat
                                                ? 'bg-emerald-600 text-white'
                                                : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                                                }`}
                                        >
                                            {cat}
                                        </button>
                                    ))}
                                </div>
                            )}

                            {filteredVendors.length > 0 ? (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {filteredVendors.map(vendor => (
                                        <VendorCard
                                            key={vendor.$id}
                                            vendor={vendor}
                                            hasDelivery={deliveryMap[vendor.$id]}
                                        />
                                    ))}
                                </div>
                            ) : (
                                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-12 text-center">
                                    <Star className="mx-auto mb-4 text-gray-400" size={48} />
                                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                                        No hay servicios en esta categoría
                                    </h3>
                                    <p className="text-gray-600 dark:text-gray-400">
                                        Intenta con otra categoría para ver más servicios
                                    </p>
                                </div>
                            )}
                        </>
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
