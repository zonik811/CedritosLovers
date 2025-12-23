'use client';

import { useState } from 'react';
import { useAuth } from '@/lib/auth';
import { createReview } from '@/lib/api';
import { X, Star, Loader2 } from 'lucide-react';

interface ReviewModalProps {
    vendorId: string;
    vendorName: string;
    onClose: () => void;
    onSuccess: () => void;
}

export default function ReviewModal({ vendorId, vendorName, onClose, onSuccess }: ReviewModalProps) {
    const { user } = useAuth();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const [formData, setFormData] = useState({
        quality: 0,
        service: 0,
        price: 0,
        delivery: 0,
        comment: '',
    });

    const [hoveredRating, setHoveredRating] = useState({
        quality: 0,
        service: 0,
        price: 0,
        delivery: 0,
    });

    const criteria = [
        { key: 'quality', label: 'Calidad', icon: '⭐' },
        { key: 'service', label: 'Servicio', icon: '👨‍💼' },
        { key: 'price', label: 'Precio', icon: '💰' },
        { key: 'delivery', label: 'Entrega', icon: '🚚' },
    ];

    const handleRatingClick = (criterion: string, rating: number) => {
        setFormData((prev) => ({ ...prev, [criterion]: rating }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!user) {
            setError('Debes iniciar sesión para dejar una reseña');
            return;
        }

        const { quality, service, price, delivery } = formData;

        if (!quality || !service || !price || !delivery) {
            setError('Por favor califica todos los criterios');
            return;
        }

        const averageRating = (quality + service + price + delivery) / 4;

        setLoading(true);
        setError('');

        try {
            // Check if user already reviewed this vendor
            const { databases: db, DATABASE_ID: dbId, COLLECTION_IDS: colIds } = await import('@/lib/appwrite');
            const { Query } = await import('appwrite');

            const existingReviews = await db.listDocuments(
                dbId,
                colIds.REVIEWS,
                [
                    Query.equal('vendorId', vendorId),
                    Query.equal('userId', user.$id)
                ]
            );

            if (existingReviews.documents.length > 0) {
                setError('Ya has dejado una reseña para este vendedor');
                setLoading(false);
                return;
            }

            // Create the review
            await createReview({
                vendorId,
                userId: user.$id,
                rating: averageRating,
                criteria: JSON.stringify({
                    quality,
                    service,
                    price,
                    delivery,
                }),
                comment: formData.comment.trim() || undefined,
            });

            onSuccess();
            onClose();
        } catch (err: any) {
            console.error('Error submitting review:', err);
            setError(err.message || 'Error al enviar la reseña. Intenta de nuevo.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900">Dejar Reseña</h2>
                        <p className="text-gray-600">{vendorName}</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                        <X size={24} />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="p-6">
                    {error && (
                        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                            <p className="text-red-600 text-sm">{error}</p>
                        </div>
                    )}

                    {/* Rating Criteria */}
                    <div className="space-y-6 mb-6">
                        {criteria.map((criterion) => (
                            <div key={criterion.key}>
                                <label className="block text-sm font-semibold text-gray-900 mb-3">
                                    {criterion.icon} {criterion.label}
                                </label>
                                <div className="flex gap-2">
                                    {[1, 2, 3, 4, 5].map((rating) => (
                                        <button
                                            key={rating}
                                            type="button"
                                            onClick={() => handleRatingClick(criterion.key, rating)}
                                            onMouseEnter={() =>
                                                setHoveredRating((prev) => ({
                                                    ...prev,
                                                    [criterion.key]: rating,
                                                }))
                                            }
                                            onMouseLeave={() =>
                                                setHoveredRating((prev) => ({
                                                    ...prev,
                                                    [criterion.key]: 0,
                                                }))
                                            }
                                            className="p-2 hover:scale-110 transition-transform"
                                        >
                                            <Star
                                                size={32}
                                                className={
                                                    rating <=
                                                        (hoveredRating[
                                                            criterion.key as 'quality' | 'service' | 'price' | 'delivery'
                                                        ] ||
                                                            formData[
                                                            criterion.key as 'quality' | 'service' | 'price' | 'delivery'
                                                            ])
                                                        ? 'fill-yellow-400 text-yellow-400'
                                                        : 'text-gray-300'
                                                }
                                            />
                                        </button>
                                    ))}
                                    <span className="ml-3 text-sm text-gray-600 flex items-center">
                                        {formData[criterion.key as 'quality' | 'service' | 'price' | 'delivery']
                                            ? `${formData[criterion.key as 'quality' | 'service' | 'price' | 'delivery']}/5`
                                            : 'Sin calificar'}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Comment */}
                    <div className="mb-6">
                        <label
                            htmlFor="comment"
                            className="block text-sm font-semibold text-gray-900 mb-2"
                        >
                            Comentario (Opcional)
                        </label>
                        <textarea
                            id="comment"
                            value={formData.comment}
                            onChange={(e) =>
                                setFormData((prev) => ({ ...prev, comment: e.target.value }))
                            }
                            rows={4}
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                            placeholder="Cuéntanos sobre tu experiencia..."
                        />
                    </div>

                    {/* Submit */}
                    <div className="flex gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex-1 px-6 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        >
                            {loading ? (
                                <>
                                    <Loader2 className="animate-spin" size={20} />
                                    Enviando...
                                </>
                            ) : (
                                'Enviar Reseña'
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
