'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
    getCategories,
    getSubcategoriesByCategory,
    getVendors,
} from '@/lib/api';
import type { Category, Subcategory, Vendor } from '@/lib/types';
import VendorCard from '@/components/VendorCard';
import { Loader2, ArrowLeft } from 'lucide-react';

export default function SubcategoryPage() {
    const params = useParams();
    const categorySlug = params.categoria as string;
    const subcategorySlug = params.subcategoria as string;

    const [category, setCategory] = useState<Category | null>(null);
    const [subcategory, setSubcategory] = useState<Subcategory | null>(null);
    const [vendors, setVendors] = useState<Vendor[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadData() {
            try {
                const categories = await getCategories();
                const currentCategory = categories.find((c) => c.slug === categorySlug);

                if (currentCategory) {
                    setCategory(currentCategory);

                    const subs = await getSubcategoriesByCategory(currentCategory.$id);
                    const currentSub = subs.find((s) => s.slug === subcategorySlug);

                    if (currentSub) {
                        setSubcategory(currentSub);

                        const vends = await getVendors({
                            categoryId: currentCategory.$id,
                            subcategoryId: currentSub.$id,
                        });
                        setVendors(vends);
                    }
                }
            } catch (error) {
                console.error('Error loading subcategory data:', error);
            } finally {
                setLoading(false);
            }
        }
        loadData();
    }, [categorySlug, subcategorySlug]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Loader2 className="animate-spin text-emerald-600" size={48} />
            </div>
        );
    }

    if (!category || !subcategory) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <h1 className="text-2xl font-bold text-gray-900 mb-4">
                        Subcategoría no encontrada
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
                {/* Breadcrumb */}
                <div className="flex items-center gap-2 mb-6 text-sm">
                    <Link
                        href="/catalogo"
                        className="text-emerald-600 hover:text-emerald-700"
                    >
                        Catálogo
                    </Link>
                    <span className="text-gray-400">/</span>
                    <Link
                        href={`/catalogo/${categorySlug}`}
                        className="text-emerald-600 hover:text-emerald-700"
                    >
                        {category.name}
                    </Link>
                    <span className="text-gray-400">/</span>
                    <span className="text-gray-700">{subcategory.name}</span>
                </div>

                {/* Back Button */}
                <Link
                    href={`/catalogo/${categorySlug}`}
                    className="inline-flex items-center text-emerald-600 hover:text-emerald-700 mb-6 font-medium"
                >
                    <ArrowLeft size={20} className="mr-2" />
                    Volver a {category.name}
                </Link>

                {/* Subcategory Header */}
                <div className="bg-white rounded-2xl p-8 shadow-lg mb-8">
                    <div className="flex items-center gap-4">
                        <span className="text-6xl">{subcategory.icon || category.icon}</span>
                        <div>
                            <h1 className="text-3xl md:text-4xl font-bold text-gray-900">
                                {subcategory.name}
                            </h1>
                            <p className="text-gray-600 mt-2">
                                {vendors.length} {vendors.length === 1 ? 'negocio' : 'negocios'} disponibles
                            </p>
                        </div>
                    </div>
                </div>

                {/* Vendors Grid */}
                {vendors.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {vendors.map((vendor) => (
                            <VendorCard key={vendor.$id} vendor={vendor} />
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-16 bg-white rounded-xl">
                        <span className="text-6xl mb-4 block">{subcategory.icon || '🔍'}</span>
                        <p className="text-gray-500 text-lg mb-4">
                            Aún no hay negocios en {subcategory.name}
                        </p>
                        <Link
                            href="/solicitar-tienda"
                            className="inline-block px-6 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium"
                        >
                            Registrar mi Negocio
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
}
