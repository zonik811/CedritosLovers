'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { getVendorById, getVendorReviews } from '@/lib/api';
import { getVendorExtendedInfo, parseSchedule } from '@/lib/vendor-extended-api';
import { useAuth } from '@/lib/auth';
import type { Vendor, Review, VendorExtendedInfo } from '@/lib/types';
import RatingStars from '@/components/RatingStars';
import ReviewModal from '@/components/ReviewModal';
import {
    Loader2,
    ArrowLeft,
    MapPin,
    Clock,
    Phone,
    ExternalLink,
    Star,
    Truck,
} from 'lucide-react';
import WeekScheduleDisplay from '@/components/WeekScheduleDisplay';

export default function VendorDetailPage() {
    const params = useParams();
    const router = useRouter();
    const { user } = useAuth();
    const vendorId = params.id as string;

    const [vendor, setVendor] = useState<Vendor | null>(null);
    const [reviews, setReviews] = useState<Review[]>([]);
    const [extendedInfo, setExtendedInfo] = useState<VendorExtendedInfo | null>(null);
    const [loading, setLoading] = useState(true);
    const [showReviewModal, setShowReviewModal] = useState(false);

    async function loadVendorData() {
        try {
            const [vendorData, reviewsData, extendedData] = await Promise.all([
                getVendorById(vendorId),
                getVendorReviews(vendorId),
                getVendorExtendedInfo(vendorId),
            ]);
            setVendor(vendorData);
            setReviews(reviewsData);
            setExtendedInfo(extendedData);
        } catch (error) {
            console.error('Error loading vendor:', error);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadVendorData();
    }, [vendorId]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Loader2 className="animate-spin text-emerald-600" size={48} />
            </div>
        );
    }

    if (!vendor) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <h1 className="text-2xl font-bold text-gray-900 mb-4">
                        Negocio no encontrado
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

    const whatsappUrl = vendor.whatsappNumber
        ? `https://wa.me/${vendor.whatsappNumber.replace(/[^0-9]/g, '')}`
        : null;

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Cover Image */}
            <div className="h-64 md:h-96 bg-gradient-to-br from-emerald-400 to-teal-500 relative">
                {vendor.coverImage && (
                    <img
                        src={vendor.coverImage}
                        alt={vendor.name}
                        className="w-full h-full object-cover"
                    />
                )}
                <div className="absolute inset-0 bg-black/20" />
            </div>

            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 -mt-20 relative z-10 pb-12">
                {/* Main Card */}
                <div className="bg-white rounded-2xl shadow-2xl p-8">
                    {/* Header */}
                    <div className="flex flex-col md:flex-row gap-6 mb-8">
                        {/* Logo */}
                        {vendor.logo && (
                            <div className="w-32 h-32 rounded-2xl border-4 border-white shadow-xl overflow-hidden bg-white flex-shrink-0">
                                <img
                                    src={vendor.logo}
                                    alt={`${vendor.name} logo`}
                                    className="w-full h-full object-cover"
                                />
                            </div>
                        )}

                        <div className="flex-1">
                            {/* Back Button */}
                            <Link
                                href="/catalogo"
                                className="inline-flex items-center text-emerald-600 hover:text-emerald-700 mb-4 font-medium text-sm"
                            >
                                <ArrowLeft size={16} className="mr-1" />
                                Volver al catálogo
                            </Link>

                            {/* Name */}
                            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">
                                {vendor.name}
                            </h1>

                            {/* Rating */}
                            <div className="flex items-center gap-4 mb-4">
                                <RatingStars rating={vendor.averageRating} size={24} showNumber />
                                <span className="text-gray-600">
                                    ({vendor.totalReviews}{' '}
                                    {vendor.totalReviews === 1 ? 'review' : 'reviews'})
                                </span>
                            </div>

                            {/* Status Badges */}
                            <div className="flex gap-2 flex-wrap">
                                {vendor.status === 'approved' && (
                                    <span className="inline-block bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-semibold">
                                        ✓ Verificado
                                    </span>
                                )}
                                {/* Delivery Only Badge */}
                                {!vendor.address && extendedInfo?.hasDelivery && (
                                    <span className="inline-block bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full text-sm font-semibold">
                                        🚚 Solo Domicilios
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Quick Info - Solo mostrar si hay datos */}
                    {(vendor.address || vendor.hours) && (
                        <div className="grid md:grid-cols-2 gap-4 mb-8">
                            {vendor.address && (
                                <div className="flex items-start gap-3 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                                    <MapPin className="text-emerald-600 flex-shrink-0 mt-1" size={20} />
                                    <div>
                                        <p className="font-medium text-gray-900 dark:text-white">Ubicación</p>
                                        <p className="text-gray-600 dark:text-gray-400">{vendor.address}</p>
                                    </div>
                                </div>
                            )}

                            {vendor.hours && (
                                <div className="flex items-start gap-3 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                                    <Clock className="text-emerald-600 flex-shrink-0 mt-1" size={20} />
                                    <div>
                                        <p className="font-medium text-gray-900 dark:text-white">Horario</p>
                                        <p className="text-gray-600 dark:text-gray-400">{vendor.hours}</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Description */}
                    <div className="mb-8">
                        <h2 className="text-2xl font-bold text-gray-900 mb-4">Sobre nosotros</h2>
                        <p className="text-gray-700 text-lg leading-relaxed whitespace-pre-line">
                            {vendor.description}
                        </p>
                    </div>

                    {/* Extended Info Section */}
                    {extendedInfo && (
                        <div className="mb-8 p-6 bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-gray-800 dark:to-gray-700 rounded-xl border-2 border-emerald-200 dark:border-emerald-700">
                            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
                                <Truck className="text-emerald-600" size={28} />
                                Información de Servicio
                            </h2>

                            <div className="grid md:grid-cols-2 gap-6">
                                {/* Delivery Info */}
                                <div className="bg-white dark:bg-gray-800 rounded-lg p-5 shadow-md">
                                    <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-3">Domicilio</h3>
                                    {extendedInfo.hasDelivery ? (
                                        <div className="space-y-2">
                                            <div className="flex items-center gap-2 text-green-600">
                                                <Truck size={20} />
                                                <span className="font-semibold">¡Hacemos domicilios!</span>
                                            </div>
                                            {extendedInfo.deliveryFee && (
                                                <p className="text-gray-700 dark:text-gray-300">
                                                    <span className="font-medium">Costo:</span> ${extendedInfo.deliveryFee.toLocaleString()} COP
                                                </p>
                                            )}
                                            {extendedInfo.minDeliveryAmount && (
                                                <p className="text-gray-700 dark:text-gray-300">
                                                    <span className="font-medium">Pedido mínimo:</span> ${extendedInfo.minDeliveryAmount.toLocaleString()} COP
                                                </p>
                                            )}
                                        </div>
                                    ) : (
                                        <p className="text-gray-500 dark:text-gray-400">No ofrece servicio a domicilio</p>
                                    )}
                                </div>

                                {/* Schedule */}
                                <div className="bg-white dark:bg-gray-800 rounded-lg p-5 shadow-md">
                                    <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                                        <Clock size={20} className="text-emerald-600" />
                                        Horarios de Atención
                                    </h3>
                                    <WeekScheduleDisplay schedule={parseSchedule(extendedInfo.schedule)} />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Contact Buttons */}
                    <div className="flex flex-col sm:flex-row gap-4 mb-8">
                        {whatsappUrl && vendor.contactType !== 'digital_catalog' && (
                            <a
                                href={whatsappUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex-1 flex items-center justify-center gap-3 px-6 py-4 bg-green-500 text-white rounded-xl hover:bg-green-600 transition-colors font-semibold text-lg shadow-lg"
                            >
                                <Phone size={24} />
                                Contactar por WhatsApp
                            </a>
                        )}

                        {vendor.catalogUrl && vendor.contactType !== 'whatsapp' && (
                            <a
                                href={vendor.catalogUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex-1 flex items-center justify-center gap-3 px-6 py-4 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-colors font-semibold text-lg shadow-lg"
                            >
                                <ExternalLink size={24} />
                                Ver Catálogo Digital
                            </a>
                        )}
                    </div>

                    {/* Reviews Section */}
                    <div>
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-2xl font-bold text-gray-900">
                                Reviews ({reviews.length})
                            </h2>
                            <button
                                onClick={() => {
                                    if (!user) {
                                        router.push('/login');
                                    } else {
                                        setShowReviewModal(true);
                                    }
                                }}
                                className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium"
                            >
                                Escribir Review
                            </button>
                        </div>

                        {reviews.length > 0 ? (
                            <div className="space-y-4">
                                {reviews.map((review) => {
                                    const criteria = typeof review.criteria === 'string'
                                        ? JSON.parse(review.criteria)
                                        : review.criteria;

                                    return (
                                        <div
                                            key={review.$id}
                                            className="border border-gray-200 rounded-lg p-6"
                                        >
                                            <div className="flex items-start justify-between mb-3">
                                                <div>
                                                    <RatingStars rating={review.rating} size={18} />
                                                    <p className="text-sm text-gray-500 mt-1">
                                                        {new Date(review.$createdAt).toLocaleDateString('es-EC', {
                                                            year: 'numeric',
                                                            month: 'long',
                                                            day: 'numeric',
                                                        })}
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Criteria Breakdown */}
                                            {criteria && (
                                                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                                                    {criteria.quality && (
                                                        <div className="text-center p-2 bg-gray-50 rounded">
                                                            <p className="text-xs text-gray-600 mb-1">Calidad</p>
                                                            <RatingStars rating={criteria.quality} size={14} />
                                                        </div>
                                                    )}
                                                    {criteria.service && (
                                                        <div className="text-center p-2 bg-gray-50 rounded">
                                                            <p className="text-xs text-gray-600 mb-1">Servicio</p>
                                                            <RatingStars rating={criteria.service} size={14} />
                                                        </div>
                                                    )}
                                                    {criteria.price && (
                                                        <div className="text-center p-2 bg-gray-50 rounded">
                                                            <p className="text-xs text-gray-600 mb-1">Precio</p>
                                                            <RatingStars rating={criteria.price} size={14} />
                                                        </div>
                                                    )}
                                                    {criteria.delivery && (
                                                        <div className="text-center p-2 bg-gray-50 rounded">
                                                            <p className="text-xs text-gray-600 mb-1">Entrega</p>
                                                            <RatingStars rating={criteria.delivery} size={14} />
                                                        </div>
                                                    )}
                                                </div>
                                            )}

                                            {review.comment && (
                                                <p className="text-gray-700">{review.comment}</p>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="text-center py-12 bg-gray-50 rounded-lg">
                                <Star className="mx-auto mb-4 text-gray-400" size={48} />
                                <p className="text-gray-500 text-lg mb-2">
                                    Aún no hay reviews para este negocio
                                </p>
                                <p className="text-gray-400">
                                    Sé el primero en compartir tu experiencia
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Review Modal */}
            {showReviewModal && vendor && (
                <ReviewModal
                    vendorId={vendorId}
                    vendorName={vendor.name}
                    onClose={() => setShowReviewModal(false)}
                    onSuccess={() => {
                        loadVendorData(); // Reload reviews after submission
                    }}
                />
            )}
        </div>
    );
}
