'use client';

import { useState } from 'react';
import { X, Megaphone, Upload, Loader2, Check } from 'lucide-react';
import { AD_PLANS } from '@/lib/types';
import type { AdPlanType } from '@/lib/types';
import { createAdvertisementRequest } from '@/lib/advertisements-api';
import { uploadImage, getImageUrl } from '@/lib/api';

interface AdvertisementRequestModalProps {
    vendorId: string;
    vendorName: string;
    onClose: () => void;
    onSuccess: () => void;
}

export default function AdvertisementRequestModal({
    vendorId,
    vendorName,
    onClose,
    onSuccess
}: AdvertisementRequestModalProps) {
    const [selectedPlan, setSelectedPlan] = useState<AdPlanType | null>(null);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState('');
    const [saving, setSaving] = useState(false);
    const [step, setStep] = useState(1); // 1: plan, 2: content

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (!file.type.startsWith('image/')) {
            alert('Por favor selecciona una imagen válida');
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            alert('La imagen no debe superar 5MB');
            return;
        }

        setImageFile(file);
        const reader = new FileReader();
        reader.onloadend = () => setImagePreview(reader.result as string);
        reader.readAsDataURL(file);
    };

    const handleSubmit = async () => {
        if (!selectedPlan || !title || !imageFile) {
            alert('Por favor completa todos los campos requeridos');
            return;
        }

        setSaving(true);
        try {
            // Upload image
            const imageId = await uploadImage(imageFile);
            const imageUrl = getImageUrl(imageId);

            // Create ad request
            await createAdvertisementRequest({
                vendorId,
                vendorName,
                image: imageUrl,
                title,
                description: description || undefined,
                planType: selectedPlan,
                planDays: AD_PLANS[selectedPlan].days,
                price: AD_PLANS[selectedPlan].price,
            });

            alert('✅ ¡Solicitud enviada! Te notificaremos cuando sea aprobada.');
            onSuccess();
            onClose();
        } catch (error: any) {
            console.error('Error creating ad request:', error);
            alert(`❌ Error: ${error.message}`);
        } finally {
            setSaving(false);
        }
    };

    const formatPrice = (price: number) => {
        return new Intl.NumberFormat('es-CO', {
            style: 'currency',
            currency: 'COP',
            minimumFractionDigits: 0
        }).format(price);
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-gray-800 rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4 flex justify-between items-center">
                    <div className="flex items-center gap-3">
                        <Megaphone className="text-emerald-600" size={28} />
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                            Promocionar Mi Negocio
                        </h2>
                    </div>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                    >
                        <X size={24} />
                    </button>
                </div>

                <div className="p-6">
                    {/* Step 1: Select Plan */}
                    {step === 1 && (
                        <div className="space-y-6">
                            <div>
                                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                                    Elige tu plan de publicidad
                                </h3>
                                <p className="text-gray-600 dark:text-gray-400">
                                    Tu anuncio aparecerá en el carrusel de la página principal
                                </p>
                            </div>

                            <div className="grid md:grid-cols-3 gap-4">
                                {(Object.keys(AD_PLANS) as AdPlanType[]).map((planKey) => {
                                    const plan = AD_PLANS[planKey];
                                    const isSelected = selectedPlan === planKey;
                                    return (
                                        <button
                                            key={planKey}
                                            onClick={() => setSelectedPlan(planKey)}
                                            className={`p-6 rounded-xl border-2 text-left transition-all ${isSelected
                                                    ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20'
                                                    : 'border-gray-200 dark:border-gray-600 hover:border-emerald-300'
                                                }`}
                                        >
                                            <div className="flex justify-between items-start mb-4">
                                                <span className={`text-lg font-bold ${isSelected ? 'text-emerald-600' : 'text-gray-900 dark:text-white'
                                                    }`}>
                                                    {plan.name}
                                                </span>
                                                {isSelected && (
                                                    <Check className="text-emerald-600" size={20} />
                                                )}
                                            </div>
                                            <div className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                                                {formatPrice(plan.price)}
                                            </div>
                                            <div className="text-gray-600 dark:text-gray-400">
                                                {plan.days} días de publicidad
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>

                            <button
                                onClick={() => setStep(2)}
                                disabled={!selectedPlan}
                                className="w-full py-3 bg-emerald-600 text-white rounded-lg font-semibold hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            >
                                Continuar
                            </button>
                        </div>
                    )}

                    {/* Step 2: Content */}
                    {step === 2 && (
                        <div className="space-y-6">
                            <button
                                onClick={() => setStep(1)}
                                className="text-emerald-600 hover:text-emerald-700 text-sm font-medium"
                            >
                                ← Cambiar plan
                            </button>

                            {/* Selected Plan Summary */}
                            {selectedPlan && (
                                <div className="bg-emerald-50 dark:bg-emerald-900/20 p-4 rounded-lg">
                                    <div className="flex justify-between items-center">
                                        <span className="font-medium text-gray-900 dark:text-white">
                                            Plan {AD_PLANS[selectedPlan].name}
                                        </span>
                                        <span className="font-bold text-emerald-600">
                                            {formatPrice(AD_PLANS[selectedPlan].price)} / {AD_PLANS[selectedPlan].days} días
                                        </span>
                                    </div>
                                </div>
                            )}

                            {/* Image Upload */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                                    Imagen Promocional *
                                </label>
                                {!imagePreview ? (
                                    <div className="relative">
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={handleImageChange}
                                            className="hidden"
                                            id="ad-image"
                                        />
                                        <label
                                            htmlFor="ad-image"
                                            className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg cursor-pointer hover:border-emerald-500 transition-colors"
                                        >
                                            <Upload className="text-gray-400 mb-2" size={32} />
                                            <span className="text-gray-600 dark:text-gray-400">
                                                Subir imagen (1200x400 recomendado)
                                            </span>
                                        </label>
                                    </div>
                                ) : (
                                    <div className="relative">
                                        <img
                                            src={imagePreview}
                                            alt="Preview"
                                            className="w-full h-48 object-cover rounded-lg"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setImageFile(null);
                                                setImagePreview('');
                                            }}
                                            className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full hover:bg-red-600"
                                        >
                                            <X size={16} />
                                        </button>
                                    </div>
                                )}
                            </div>

                            {/* Title */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                                    Título de la Promoción *
                                </label>
                                <input
                                    type="text"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    maxLength={50}
                                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-emerald-500 text-gray-900 dark:text-white bg-white dark:bg-gray-700"
                                    placeholder="Ej: ¡2x1 en toda la tienda!"
                                />
                                <p className="text-xs text-gray-500 mt-1">{title.length}/50 caracteres</p>
                            </div>

                            {/* Description */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                                    Descripción (opcional)
                                </label>
                                <textarea
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    maxLength={150}
                                    rows={3}
                                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-emerald-500 text-gray-900 dark:text-white bg-white dark:bg-gray-700"
                                    placeholder="Describe tu promoción..."
                                />
                                <p className="text-xs text-gray-500 mt-1">{description.length}/150 caracteres</p>
                            </div>

                            {/* Submit */}
                            <div className="flex gap-3">
                                <button
                                    onClick={onClose}
                                    className="flex-1 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg font-semibold hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                                >
                                    Cancelar
                                </button>
                                <button
                                    onClick={handleSubmit}
                                    disabled={saving || !imageFile || !title}
                                    className="flex-1 py-3 bg-emerald-600 text-white rounded-lg font-semibold hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
                                >
                                    {saving ? (
                                        <>
                                            <Loader2 className="animate-spin" size={20} />
                                            Enviando...
                                        </>
                                    ) : (
                                        <>
                                            <Megaphone size={20} />
                                            Solicitar Publicidad
                                        </>
                                    )}
                                </button>
                            </div>

                            <p className="text-xs text-gray-500 dark:text-gray-400 text-center">
                                Tu solicitud será revisada por un administrador. Recibirás una notificación cuando sea aprobada.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
