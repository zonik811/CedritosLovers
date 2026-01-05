'use client';

import { ExternalLink, MapPin, Phone } from 'lucide-react';
import { RENTAL_PROPERTY_TYPES } from '@/lib/types';
import type { Rental } from '@/lib/types';

interface RentalCardProps {
    rental: Rental;
}

export default function RentalCard({ rental }: RentalCardProps) {
    const propertyType = RENTAL_PROPERTY_TYPES[rental.propertyType];

    const formatPrice = (price: number) => {
        return new Intl.NumberFormat('es-CO', {
            style: 'currency',
            currency: 'COP',
            minimumFractionDigits: 0
        }).format(price);
    };

    const handleWhatsApp = () => {
        const phone = rental.userPhone.replace(/\D/g, '');
        const message = encodeURIComponent(`Hola, me interesa el arriendo: ${rental.title}`);
        window.open(`https://wa.me/57${phone}?text=${message}`, '_blank');
    };

    return (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
            {/* Image */}
            <div className="relative h-48">
                {rental.images && rental.images.length > 0 ? (
                    <img
                        src={rental.images[0]}
                        alt={rental.title}
                        className="w-full h-full object-cover"
                    />
                ) : (
                    <div className="w-full h-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                        <span className="text-6xl">{propertyType.icon}</span>
                    </div>
                )}
                {/* Property Type Badge */}
                <span className="absolute top-3 left-3 px-3 py-1 bg-white dark:bg-gray-900 rounded-full text-sm font-semibold shadow-md">
                    {propertyType.icon} {propertyType.name}
                </span>
                {/* Image Count */}
                {rental.images && rental.images.length > 1 && (
                    <span className="absolute bottom-3 right-3 px-2 py-1 bg-black/50 text-white text-xs rounded">
                        📷 {rental.images.length} fotos
                    </span>
                )}
            </div>

            {/* Content */}
            <div className="p-5">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1 line-clamp-1">
                    {rental.title}
                </h3>

                {rental.address && (
                    <p className="text-gray-500 dark:text-gray-400 text-sm flex items-center gap-1 mb-2">
                        <MapPin size={14} />
                        {rental.address}
                    </p>
                )}

                <p className="text-gray-600 dark:text-gray-300 text-sm line-clamp-2 mb-4">
                    {rental.description}
                </p>

                {/* Price */}
                <div className="flex items-baseline gap-1 mb-4">
                    <span className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                        {formatPrice(rental.price)}
                    </span>
                    <span className="text-gray-500 text-sm">/mes</span>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                    <button
                        onClick={handleWhatsApp}
                        className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors font-medium"
                    >
                        <Phone size={18} />
                        Contactar
                    </button>
                    {rental.externalUrl && (
                        <a
                            href={rental.externalUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                            title="Ver más detalles"
                        >
                            <ExternalLink size={18} />
                        </a>
                    )}
                </div>

                {/* Publisher */}
                <p className="text-xs text-gray-400 mt-3 text-center">
                    Publicado por {rental.userName}
                </p>
            </div>
        </div>
    );
}
