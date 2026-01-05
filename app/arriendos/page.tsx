'use client';

import { useState, useEffect } from 'react';
import { Home, Building2, Car, Package, Plus, Filter, Loader2 } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { getActiveRentals } from '@/lib/rentals-api';
import { RENTAL_PROPERTY_TYPES } from '@/lib/types';
import type { Rental, RentalPropertyType } from '@/lib/types';
import RentalCard from '@/components/RentalCard';
import RentalRequestModal from '@/components/RentalRequestModal';

export default function ArriendosPage() {
    const { user } = useAuth();
    const [rentals, setRentals] = useState<Rental[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<RentalPropertyType | 'all'>('all');
    const [showModal, setShowModal] = useState(false);

    useEffect(() => {
        loadRentals();
    }, [filter]);

    async function loadRentals() {
        setLoading(true);
        try {
            const data = await getActiveRentals(filter === 'all' ? undefined : filter);
            setRentals(data);
        } catch (error) {
            console.error('Error loading rentals:', error);
        } finally {
            setLoading(false);
        }
    }

    const typeIcons = {
        house: <Home size={20} />,
        apartment: <Building2 size={20} />,
        parking: <Car size={20} />,
        storage: <Package size={20} />,
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
            {/* Hero */}
            <section className="bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 text-white py-16">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <h1 className="text-4xl md:text-5xl font-bold mb-4">
                        🏠 Arriendos en Novaterra
                    </h1>
                    <p className="text-xl text-blue-100 max-w-2xl mx-auto mb-8">
                        Encuentra casas, apartamentos, parqueaderos y bodegas en arriendo dentro de nuestra comunidad
                    </p>
                    <button
                        onClick={() => user ? setShowModal(true) : window.location.href = '/login'}
                        className="inline-flex items-center gap-2 px-8 py-4 bg-white text-blue-600 rounded-lg font-semibold text-lg hover:bg-blue-50 transition-all transform hover:scale-105 shadow-xl"
                    >
                        <Plus size={24} />
                        Publicar mi Arriendo
                    </button>
                </div>
            </section>

            {/* Filters */}
            <section className="sticky top-0 z-10 bg-white dark:bg-gray-800 shadow-md py-4">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center gap-2 overflow-x-auto pb-2">
                        <Filter size={20} className="text-gray-500 flex-shrink-0" />
                        <button
                            onClick={() => setFilter('all')}
                            className={`px-4 py-2 rounded-full font-medium whitespace-nowrap transition-colors ${filter === 'all'
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                                }`}
                        >
                            Todos
                        </button>
                        {(Object.keys(RENTAL_PROPERTY_TYPES) as RentalPropertyType[]).map((type) => (
                            <button
                                key={type}
                                onClick={() => setFilter(type)}
                                className={`flex items-center gap-2 px-4 py-2 rounded-full font-medium whitespace-nowrap transition-colors ${filter === type
                                        ? 'bg-blue-600 text-white'
                                        : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                                    }`}
                            >
                                {typeIcons[type]}
                                {RENTAL_PROPERTY_TYPES[type].name}
                            </button>
                        ))}
                    </div>
                </div>
            </section>

            {/* Listings */}
            <section className="py-12">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    {loading ? (
                        <div className="flex items-center justify-center py-20">
                            <Loader2 className="animate-spin text-blue-600" size={48} />
                        </div>
                    ) : rentals.length === 0 ? (
                        <div className="text-center py-20">
                            <Home className="mx-auto text-gray-400 mb-4" size={64} />
                            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                                No hay arriendos disponibles
                            </h2>
                            <p className="text-gray-600 dark:text-gray-400 mb-6">
                                {filter !== 'all'
                                    ? `No hay ${RENTAL_PROPERTY_TYPES[filter].name.toLowerCase()}s en este momento`
                                    : 'Sé el primero en publicar un arriendo'}
                            </p>
                            <button
                                onClick={() => user ? setShowModal(true) : window.location.href = '/login'}
                                className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                            >
                                <Plus size={20} />
                                Publicar mi Arriendo
                            </button>
                        </div>
                    ) : (
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {rentals.map((rental) => (
                                <RentalCard key={rental.$id} rental={rental} />
                            ))}
                        </div>
                    )}
                </div>
            </section>

            {/* Modal */}
            {showModal && user && (
                <RentalRequestModal
                    userId={user.$id}
                    userName={user.name}
                    onClose={() => setShowModal(false)}
                    onSuccess={loadRentals}
                />
            )}
        </div>
    );
}
