'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getCategories, getVendors } from '@/lib/api';
import { getVendorExtendedInfo } from '@/lib/vendor-extended-api';
import type { Category, Vendor } from '@/lib/types';
import VendorCard from '@/components/VendorCard';
import { Loader2, Store } from 'lucide-react';

export default function CatalogoPage() {
    const [categories, setCategories] = useState<Category[]>([]);
    const [vendors, setVendors] = useState<Vendor[]>([]);
    const [deliveryMap, setDeliveryMap] = useState<Record<string, boolean>>({});
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadData() {
            try {
                const [categoriesData, vendorsData] = await Promise.all([
                    getCategories(),
                    getVendors(), // Load ALL vendors without filters
                ]);
                setCategories(categoriesData);
                setVendors(vendorsData);

                // Load extended info for all vendors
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
        loadData();
    }, []);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Loader2 className="animate-spin text-emerald-600" size={48} />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="text-center mb-12">
                    <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
                        Catálogo Completo
                    </h1>
                    <p className="text-xl text-gray-600 dark:text-gray-400">
                        Explora todas las categorías y encuentra lo que necesitas
                    </p>
                </div>

                {/* Categories Grid */}
                <div className="mb-16">
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
                        Explora por Categoría
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                        {categories.map((category) => (
                            <Link
                                key={category.$id}
                                href={`/catalogo/${category.slug}`}
                                className="group"
                            >
                                <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all transform hover:-translate-y-2 border-2 border-transparent hover:border-emerald-300 dark:hover:border-emerald-500">
                                    <div className="text-center">
                                        {/* Icon */}
                                        <div className="text-7xl mb-4 transform group-hover:scale-110 transition-transform">
                                            {category.icon || '📦'}
                                        </div>

                                        {/* Category Name */}
                                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                                            {category.name}
                                        </h2>

                                        {/* Description */}
                                        {category.description && (
                                            <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">
                                                {category.description}
                                            </p>
                                        )}

                                        {/* CTA */}
                                        <div className="inline-flex items-center text-emerald-600 font-semibold group-hover:text-emerald-700">
                                            Ver más
                                            <svg
                                                className="ml-2 w-5 h-5 transform group-hover:translate-x-1 transition-transform"
                                                fill="none"
                                                stroke="currentColor"
                                                viewBox="0 0 24 24"
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth={2}
                                                    d="M9 5l7 7-7 7"
                                                />
                                            </svg>
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>

                    {/* Empty State for Categories */}
                    {categories.length === 0 && !loading && (
                        <div className="text-center py-12">
                            <p className="text-gray-500 text-lg">
                                No hay categorías disponibles en este momento.
                            </p>
                        </div>
                    )}
                </div>

                {/* All Vendors Section */}
                {vendors.length > 0 && (
                    <div className="mb-16">
                        <div className="flex items-center gap-3 mb-6">
                            <Store className="text-emerald-600" size={32} />
                            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                                Todos los Negocios
                            </h2>
                            <span className="text-gray-500 dark:text-gray-400">({vendors.length})</span>
                        </div>
                        {vendors.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                                {vendors.map((vendor) => (
                                    <VendorCard
                                        key={vendor.$id}
                                        vendor={vendor}
                                        hasDelivery={deliveryMap[vendor.$id]}
                                    />
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-12">
                                <p className="text-gray-500 text-lg">
                                    No hay negocios disponibles en este momento.
                                </p>
                            </div>
                        )}
                    </div>
                )}

                {/* CTA Section */}
                <div className="bg-gradient-to-r from-emerald-600 to-teal-600 rounded-2xl p-8 md:p-12 text-center text-white">
                    <h2 className="text-3xl font-bold mb-4">
                        ¿No encuentras lo que buscas?
                    </h2>
                    <p className="text-xl mb-6 text-emerald-100">
                        Ayúdanos a crecer sugiriendo nuevas categorías o registrando tu negocio
                    </p>
                    <Link
                        href="/solicitar-tienda"
                        className="inline-block px-8 py-4 bg-white text-emerald-600 rounded-lg font-semibold text-lg hover:bg-emerald-50 transition-colors shadow-lg"
                    >
                        Registrar mi Negocio
                    </Link>
                </div>
            </div>
        </div>
    );
}
