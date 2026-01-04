'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Star, MapPin, Phone, ExternalLink, Heart } from 'lucide-react';
import type { Vendor } from '@/lib/types';
import { useAuth } from '@/lib/auth';
import { toggleFavorite } from '@/lib/favorites-api';

interface VendorCardProps {
    vendor: Vendor;
    hasDelivery?: boolean;
    isFavorite?: boolean;
    onFavoriteChange?: (vendorId: string, newState: boolean) => void;
}

export default function VendorCard({ vendor, hasDelivery, isFavorite = false, onFavoriteChange }: VendorCardProps) {
    const router = useRouter();
    const { user } = useAuth();
    const [favorited, setFavorited] = useState(isFavorite);
    const [loading, setLoading] = useState(false);

    const whatsappUrl = vendor.whatsappNumber
        ? `https://wa.me/${vendor.whatsappNumber.replace(/[^0-9]/g, '')}`
        : null;

    const handleFavoriteClick = async (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();

        if (!user) {
            // Redirect to login if not authenticated
            router.push('/login?redirect=' + encodeURIComponent(window.location.pathname));
            return;
        }

        if (loading) return;

        setLoading(true);
        try {
            const newState = await toggleFavorite(user.$id, vendor.$id);
            setFavorited(newState);
            onFavoriteChange?.(vendor.$id, newState);
        } catch (error) {
            console.error('Error toggling favorite:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg hover:shadow-2xl transition-all overflow-hidden group relative">
            {/* Cover Image or Placeholder */}
            <div className="h-48 bg-gradient-to-br from-emerald-400 to-teal-500 relative overflow-hidden">
                {vendor.coverImage ? (
                    <img
                        src={vendor.coverImage}
                        alt={vendor.name}
                        className="w-full h-full object-cover"
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center">
                        <span className="text-white text-6xl opacity-50">
                            {vendor.name.charAt(0)}
                        </span>
                    </div>
                )}

                {/* Status Badges */}
                <div className="absolute top-4 right-4 flex gap-2">
                    {vendor.status === 'approved' && (
                        <div className="bg-green-500 text-white px-3 py-1 rounded-full text-xs font-semibold">
                            ✓ Verificado
                        </div>
                    )}
                    {hasDelivery && (
                        <div className="bg-emerald-500 text-white px-3 py-1 rounded-full text-xs font-semibold">
                            🚚 Domicilios
                        </div>
                    )}
                </div>

                {/* Favorite Heart Button */}
                <button
                    onClick={handleFavoriteClick}
                    disabled={loading}
                    className={`absolute top-4 left-4 p-2 rounded-full transition-all ${favorited
                            ? 'bg-red-500 text-white'
                            : 'bg-white/80 text-gray-600 hover:bg-white hover:text-red-500'
                        } ${loading ? 'opacity-50 cursor-wait' : 'hover:scale-110'}`}
                    title={favorited ? 'Quitar de favoritos' : 'Agregar a favoritos'}
                >
                    <Heart
                        size={20}
                        className={favorited ? 'fill-white' : ''}
                    />
                </button>
            </div>

            <div className="p-6">
                {/* Logo */}
                {vendor.logo && (
                    <div className="w-16 h-16 rounded-full border-4 border-white dark:border-gray-700 shadow-lg -mt-12 mb-4 overflow-hidden bg-white">
                        <img
                            src={vendor.logo}
                            alt={`${vendor.name} logo`}
                            className="w-full h-full object-cover"
                        />
                    </div>
                )}

                {/* Vendor Name */}
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2 group-hover:text-emerald-600 transition-colors">
                    {vendor.name}
                </h3>

                {/* Rating */}
                <div className="flex items-center mb-3">
                    <div className="flex items-center">
                        {[...Array(5)].map((_, i) => (
                            <Star
                                key={i}
                                size={16}
                                className={
                                    i < Math.floor(vendor.averageRating)
                                        ? 'text-yellow-400 fill-yellow-400'
                                        : 'text-gray-300 dark:text-gray-600'
                                }
                            />
                        ))}
                    </div>
                    <span className="ml-2 text-sm text-gray-600 dark:text-gray-400">
                        {vendor.averageRating.toFixed(1)} ({vendor.totalReviews} reviews)
                    </span>
                </div>

                {/* Description */}
                <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-2">
                    {vendor.description}
                </p>

                {/* Address */}
                {vendor.address && (
                    <div className="flex items-center text-sm text-gray-500 dark:text-gray-400 mb-2">
                        <MapPin size={14} className="mr-1 flex-shrink-0" />
                        <span className="truncate">{vendor.address}</span>
                    </div>
                )}

                {/* Hours */}
                {vendor.hours && (
                    <div className="flex items-center text-sm text-gray-500 dark:text-gray-400 mb-4">
                        <span className="mr-1">🕐</span>
                        <span>{vendor.hours}</span>
                    </div>
                )}

                {/* Action Buttons */}
                <div className="flex gap-2">
                    {/* WhatsApp Button */}
                    {whatsappUrl && vendor.contactType !== 'digital_catalog' && (
                        <a
                            href={whatsappUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors font-medium text-sm"
                        >
                            <Phone size={16} />
                            WhatsApp
                        </a>
                    )}

                    {/* Catalog Button */}
                    {vendor.catalogUrl && vendor.contactType !== 'whatsapp' && (
                        <a
                            href={vendor.catalogUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors font-medium text-sm"
                        >
                            <ExternalLink size={16} />
                            Catálogo
                        </a>
                    )}

                    {/* View Details */}
                    <Link
                        href={`/vendedor/${vendor.$id}`}
                        className="flex-1 flex items-center justify-center px-4 py-2 border-2 border-emerald-600 text-emerald-600 rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition-colors font-medium text-sm"
                    >
                        Ver más
                    </Link>
                </div>
            </div>
        </div>
    );
}
