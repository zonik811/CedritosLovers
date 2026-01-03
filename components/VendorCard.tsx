import Link from 'next/link';
import { Star, MapPin, Phone, ExternalLink } from 'lucide-react';
import type { Vendor } from '@/lib/types';

interface VendorCardProps {
    vendor: Vendor;
    hasDelivery?: boolean;
}

export default function VendorCard({ vendor, hasDelivery }: VendorCardProps) {
    const whatsappUrl = vendor.whatsappNumber
        ? `https://wa.me/${vendor.whatsappNumber.replace(/[^0-9]/g, '')}`
        : null;

    return (
        <div className="bg-white rounded-xl shadow-lg hover:shadow-2xl transition-all overflow-hidden group">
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
            </div>

            <div className="p-6">
                {/* Logo */}
                {vendor.logo && (
                    <div className="w-16 h-16 rounded-full border-4 border-white shadow-lg -mt-12 mb-4 overflow-hidden bg-white">
                        <img
                            src={vendor.logo}
                            alt={`${vendor.name} logo`}
                            className="w-full h-full object-cover"
                        />
                    </div>
                )}

                {/* Vendor Name */}
                <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-emerald-600 transition-colors">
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
                                        : 'text-gray-300'
                                }
                            />
                        ))}
                    </div>
                    <span className="ml-2 text-sm text-gray-600">
                        {vendor.averageRating.toFixed(1)} ({vendor.totalReviews} reviews)
                    </span>
                </div>

                {/* Description */}
                <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                    {vendor.description}
                </p>

                {/* Address */}
                {vendor.address && (
                    <div className="flex items-center text-sm text-gray-500 mb-2">
                        <MapPin size={14} className="mr-1 flex-shrink-0" />
                        <span className="truncate">{vendor.address}</span>
                    </div>
                )}

                {/* Hours */}
                {vendor.hours && (
                    <div className="flex items-center text-sm text-gray-500 mb-4">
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
                        className="flex-1 flex items-center justify-center px-4 py-2 border-2 border-emerald-600 text-emerald-600 rounded-lg hover:bg-emerald-50 transition-colors font-medium text-sm"
                    >
                        Ver más
                    </Link>
                </div>
            </div>
        </div>
    );
}
