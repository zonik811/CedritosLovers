'use client';

import { ExternalLink, Phone } from 'lucide-react';
import { CLASSIFIED_CATEGORIES, CLASSIFIED_CONDITIONS } from '@/lib/types';
import type { Classified } from '@/lib/types';

interface ClassifiedCardProps {
    classified: Classified;
}

export default function ClassifiedCard({ classified }: ClassifiedCardProps) {
    const category = CLASSIFIED_CATEGORIES[classified.category];
    const condition = CLASSIFIED_CONDITIONS[classified.condition];

    const formatPrice = (price: number) => {
        return new Intl.NumberFormat('es-CO', {
            style: 'currency',
            currency: 'COP',
            minimumFractionDigits: 0
        }).format(price);
    };

    const handleWhatsApp = () => {
        const phone = classified.userPhone.replace(/\D/g, '');
        const message = encodeURIComponent(`Hola, me interesa: ${classified.title} - ${formatPrice(classified.price)}`);
        window.open(`https://wa.me/57${phone}?text=${message}`, '_blank');
    };

    const conditionColors: Record<string, string> = {
        emerald: 'bg-emerald-100 text-emerald-700',
        blue: 'bg-blue-100 text-blue-700',
        amber: 'bg-amber-100 text-amber-700',
        gray: 'bg-gray-100 text-gray-700',
    };

    return (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow group">
            {/* Image */}
            <div className="relative h-48 overflow-hidden">
                {classified.images && classified.images.length > 0 ? (
                    <img
                        src={classified.images[0]}
                        alt={classified.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                ) : (
                    <div className="w-full h-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                        <span className="text-6xl">{category.icon}</span>
                    </div>
                )}
                {/* Category Badge */}
                <span className="absolute top-3 left-3 px-3 py-1 bg-white/90 dark:bg-gray-900/90 rounded-full text-sm font-semibold shadow-md backdrop-blur-sm">
                    {category.icon} {category.name}
                </span>
                {/* Condition Badge */}
                <span className={`absolute top-3 right-3 px-2 py-1 rounded-full text-xs font-semibold ${conditionColors[condition.color]}`}>
                    {condition.name}
                </span>
                {/* Image Count */}
                {classified.images && classified.images.length > 1 && (
                    <span className="absolute bottom-3 right-3 px-2 py-1 bg-black/50 text-white text-xs rounded backdrop-blur-sm">
                        📷 {classified.images.length}
                    </span>
                )}
            </div>

            {/* Content */}
            <div className="p-4">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1 line-clamp-1">
                    {classified.title}
                </h3>

                <p className="text-gray-600 dark:text-gray-300 text-sm line-clamp-2 mb-3 h-10">
                    {classified.description}
                </p>

                {/* Price */}
                <div className="mb-4">
                    <span className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                        {formatPrice(classified.price)}
                    </span>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                    <button
                        onClick={handleWhatsApp}
                        className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors font-medium text-sm"
                    >
                        <Phone size={16} />
                        Contactar
                    </button>
                    {classified.externalUrl && (
                        <a
                            href={classified.externalUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                            title="Ver más detalles"
                        >
                            <ExternalLink size={16} />
                        </a>
                    )}
                </div>

                {/* Publisher */}
                <p className="text-xs text-gray-400 mt-3 text-center">
                    Por {classified.userName}
                </p>
            </div>
        </div>
    );
}
