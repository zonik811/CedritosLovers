'use client';

import { useState, useEffect } from 'react';
import { ShoppingBag, Plus, Filter, Loader2 } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { getActiveClassifieds } from '@/lib/classifieds-api';
import { CLASSIFIED_CATEGORIES } from '@/lib/types';
import type { Classified, ClassifiedCategory } from '@/lib/types';
import ClassifiedCard from '@/components/ClassifiedCard';
import ClassifiedRequestModal from '@/components/ClassifiedRequestModal';

export default function ClasificadosPage() {
    const { user } = useAuth();
    const [classifieds, setClassifieds] = useState<Classified[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<ClassifiedCategory | 'all'>('all');
    const [showModal, setShowModal] = useState(false);

    useEffect(() => {
        loadClassifieds();
    }, [filter]);

    async function loadClassifieds() {
        setLoading(true);
        try {
            const data = await getActiveClassifieds(filter === 'all' ? undefined : filter);
            setClassifieds(data);
        } catch (error) {
            console.error('Error loading classifieds:', error);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
            {/* Hero */}
            <section className="bg-gradient-to-br from-purple-600 via-pink-600 to-rose-600 text-white py-16">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <h1 className="text-4xl md:text-5xl font-bold mb-4">
                        🛒 Clasificados Novaterra
                    </h1>
                    <p className="text-xl text-purple-100 max-w-2xl mx-auto mb-8">
                        Compra y vende artículos dentro de nuestra comunidad. Electrónicos, muebles, ropa y más.
                    </p>
                    <button
                        onClick={() => user ? setShowModal(true) : window.location.href = '/login'}
                        className="inline-flex items-center gap-2 px-8 py-4 bg-white text-purple-600 rounded-lg font-semibold text-lg hover:bg-purple-50 transition-all transform hover:scale-105 shadow-xl"
                    >
                        <Plus size={24} />
                        Publicar Artículo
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
                                    ? 'bg-purple-600 text-white'
                                    : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                                }`}
                        >
                            Todos
                        </button>
                        {(Object.keys(CLASSIFIED_CATEGORIES) as ClassifiedCategory[]).map((cat) => (
                            <button
                                key={cat}
                                onClick={() => setFilter(cat)}
                                className={`flex items-center gap-2 px-4 py-2 rounded-full font-medium whitespace-nowrap transition-colors ${filter === cat
                                        ? 'bg-purple-600 text-white'
                                        : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                                    }`}
                            >
                                <span>{CLASSIFIED_CATEGORIES[cat].icon}</span>
                                {CLASSIFIED_CATEGORIES[cat].name}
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
                            <Loader2 className="animate-spin text-purple-600" size={48} />
                        </div>
                    ) : classifieds.length === 0 ? (
                        <div className="text-center py-20">
                            <ShoppingBag className="mx-auto text-gray-400 mb-4" size={64} />
                            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                                No hay artículos disponibles
                            </h2>
                            <p className="text-gray-600 dark:text-gray-400 mb-6">
                                {filter !== 'all'
                                    ? `No hay ${CLASSIFIED_CATEGORIES[filter].name.toLowerCase()} en este momento`
                                    : 'Sé el primero en publicar un artículo'}
                            </p>
                            <button
                                onClick={() => user ? setShowModal(true) : window.location.href = '/login'}
                                className="inline-flex items-center gap-2 px-6 py-3 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700 transition-colors"
                            >
                                <Plus size={20} />
                                Publicar Artículo
                            </button>
                        </div>
                    ) : (
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                            {classifieds.map((item) => (
                                <ClassifiedCard key={item.$id} classified={item} />
                            ))}
                        </div>
                    )}
                </div>
            </section>

            {/* Modal */}
            {showModal && user && (
                <ClassifiedRequestModal
                    userId={user.$id}
                    userName={user.name}
                    onClose={() => setShowModal(false)}
                    onSuccess={loadClassifieds}
                />
            )}
        </div>
    );
}
