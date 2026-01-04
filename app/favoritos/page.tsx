'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { getUserFavorites, getFavoriteVendorIds } from '@/lib/favorites-api';
import { getVendorById } from '@/lib/api';
import { getVendorExtendedInfo } from '@/lib/vendor-extended-api';
import type { Vendor, Favorite } from '@/lib/types';
import VendorCard from '@/components/VendorCard';
import { Loader2, Heart, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function FavoritosPage() {
    const router = useRouter();
    const { user, loading: authLoading } = useAuth();
    const [vendors, setVendors] = useState<Vendor[]>([]);
    const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set());
    const [deliveryMap, setDeliveryMap] = useState<Record<string, boolean>>({});
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!authLoading && !user) {
            router.push('/login?redirect=/favoritos');
        }
    }, [user, authLoading, router]);

    useEffect(() => {
        async function loadFavorites() {
            if (!user) return;

            try {
                // Get user's favorites
                const favorites = await getUserFavorites(user.$id);
                const vendorIds = favorites.map(f => f.vendorId);
                setFavoriteIds(new Set(vendorIds));

                if (vendorIds.length === 0) {
                    setLoading(false);
                    return;
                }

                // Load vendor details for each favorite
                const vendorPromises = vendorIds.map(id => getVendorById(id));
                const vendorResults = await Promise.all(vendorPromises);
                const validVendors = vendorResults.filter((v): v is Vendor => v !== null);
                setVendors(validVendors);

                // Load extended info for delivery badges
                const deliveryPromises = validVendors.map(async (vendor) => {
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
                console.error('Error loading favorites:', error);
            } finally {
                setLoading(false);
            }
        }

        if (user) {
            loadFavorites();
        }
    }, [user]);

    const handleFavoriteChange = (vendorId: string, newState: boolean) => {
        if (!newState) {
            // Remove from display when unfavorited
            setVendors(prev => prev.filter(v => v.$id !== vendorId));
            setFavoriteIds(prev => {
                const newSet = new Set(prev);
                newSet.delete(vendorId);
                return newSet;
            });
        }
    };

    if (authLoading || loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
                <div className="text-center">
                    <Loader2 className="animate-spin text-emerald-600 mx-auto mb-4" size={48} />
                    <p className="text-gray-600 dark:text-gray-400">Cargando favoritos...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="mb-8">
                    <Link
                        href="/catalogo"
                        className="inline-flex items-center text-emerald-600 hover:text-emerald-700 mb-4"
                    >
                        <ArrowLeft size={20} className="mr-2" />
                        Volver al catálogo
                    </Link>
                    <div className="flex items-center gap-4">
                        <Heart className="text-red-500 fill-red-500" size={40} />
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                                Mis Favoritos
                            </h1>
                            <p className="text-gray-600 dark:text-gray-400">
                                {vendors.length} {vendors.length === 1 ? 'negocio guardado' : 'negocios guardados'}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Content */}
                {vendors.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {vendors.map(vendor => (
                            <VendorCard
                                key={vendor.$id}
                                vendor={vendor}
                                hasDelivery={deliveryMap[vendor.$id]}
                                isFavorite={true}
                                onFavoriteChange={handleFavoriteChange}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-12 text-center">
                        <Heart className="mx-auto mb-4 text-gray-300 dark:text-gray-600" size={64} />
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                            Aún no tienes favoritos
                        </h2>
                        <p className="text-gray-600 dark:text-gray-400 mb-6">
                            Explora el catálogo y haz click en el corazón para guardar tus negocios preferidos
                        </p>
                        <Link
                            href="/catalogo"
                            className="inline-flex items-center px-6 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-semibold"
                        >
                            Explorar Catálogo
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
}
