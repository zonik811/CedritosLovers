'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { getCategories, getSubcategoriesByCategory, getVendors } from '@/lib/api';
import type { Category, Subcategory, Vendor } from '@/lib/types';
import VendorCard from '@/components/VendorCard';
import { Loader2, ArrowLeft } from 'lucide-react';

export default function CategoryPage() {
    const params = useParams();
    const categorySlug = params.categoria as string;

    const [category, setCategory] = useState<Category | null>(null);
    const [subcategories, setSubcategories] = useState<Subcategory[]>([]);
    const [vendors, setVendors] = useState<Vendor[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadData() {
            try {
                // Load all categories to find the current one
                const categories = await getCategories();
                const currentCategory = categories.find((c) => c.slug === categorySlug);

                if (currentCategory) {
                    setCategory(currentCategory);

                    // Load subcategories and vendors
                    const [subs, vends] = await Promise.all([
                        getSubcategoriesByCategory(currentCategory.$id),
                        getVendors({ categoryId: currentCategory.$id }),
                    ]);

                    setSubcategories(subs);
                    setVendors(vends);
                }
            } catch (error) {
                console.error('Error loading category data:', error);
            } finally {
                setLoading(false);
            }
        }
        loadData();
    }, [categorySlug]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Loader2 className="animate-spin text-emerald-600" size={48} />
            </div>
        );
    }

    if (!category) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <h1 className="text-2xl font-bold text-gray-900 mb-4">
                        Categoría no encontrada
                    </h1>
                    <Link
                        href="/catalogo"
                        className="text-emerald-600 hover:text-emerald-700 font-medium"
                    >
                        Volver al catálogo
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Back Button */}
                <Link
                    href="/catalogo"
                    className="inline-flex items-center text-emerald-600 hover:text-emerald-700 mb-6 font-medium"
                >
                    <ArrowLeft size={20} className="mr-2" />
                    Volver al catálogo
                </Link>

                {/* Category Header */}
                <div className="bg-gradient-to-r from-emerald-600 to-teal-600 rounded-2xl p-8 md:p-12 text-white mb-8">
                    <div className="flex items-center gap-4 mb-4">
                        <span className="text-6xl">{category.icon}</span>
                        <div>
                            <h1 className="text-4xl md:text-5xl font-bold">{category.name}</h1>
                            {category.description && (
                                <p className="text-xl text-emerald-100 mt-2">
                                    {category.description}
                                </p>
                            )}
                        </div>
                    </div>
                    <p className="text-emerald-100">
                        {vendors.length} {vendors.length === 1 ? 'negocio' : 'negocios'} en esta categoría
                    </p>
                </div>

                {/* Subcategories Filter */}
                {subcategories.length > 0 && (
                    <div className="mb-8">
                        <h2 className="text-lg font-semibold text-gray-900 mb-4">
                            Filtrar por subcategoría:
                        </h2>
                        <div className="flex flex-wrap gap-3">
                            <Link
                                href={`/catalogo/${categorySlug}`}
                                className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium"
                            >
                                Todas
                            </Link>
                            {subcategories.map((sub) => (
                                <Link
                                    key={sub.$id}
                                    href={`/catalogo/${categorySlug}/${sub.slug}`}
                                    className="px-4 py-2 bg-white text-gray-700 rounded-lg hover:bg-gray-100 transition-colors border border-gray-300 font-medium"
                                >
                                    {sub.icon} {sub.name}
                                </Link>
                            ))}
                        </div>
                    </div>
                )}

                {/* Vendors Grid */}
                {vendors.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {vendors.map((vendor) => (
                            <VendorCard key={vendor.$id} vendor={vendor} />
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-16 bg-white rounded-xl">
                        <p className="text-gray-500 text-lg mb-4">
                            Aún no hay negocios en esta categoría
                        </p>
                        <Link
                            href="/solicitar-tienda"
                            className="inline-block px-6 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium"
                        >
                            Sé el primero en registrarte
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
}
