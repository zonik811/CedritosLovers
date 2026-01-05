'use client';

import { useState, useEffect } from 'react';
import { X, Home, Building2, Car, Package, Upload, Loader2, Check, CheckCircle, MessageCircle, Sparkles, Link2 } from 'lucide-react';
import { AD_PLANS, RENTAL_PROPERTY_TYPES } from '@/lib/types';
import type { AdPlanType, RentalPropertyType } from '@/lib/types';
import { createRentalRequest, getUserRentals } from '@/lib/rentals-api';
import { uploadImage, getImageUrl } from '@/lib/api';

interface RentalRequestModalProps {
    userId: string;
    userName: string;
    onClose: () => void;
    onSuccess: () => void;
}

export default function RentalRequestModal({
    userId,
    userName,
    onClose,
    onSuccess
}: RentalRequestModalProps) {
    const [step, setStep] = useState(1); // 1: type, 2: plan, 3: details, 4: success
    const [selectedType, setSelectedType] = useState<RentalPropertyType | null>(null);
    const [selectedPlan, setSelectedPlan] = useState<AdPlanType | null>(null);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [price, setPrice] = useState('');
    const [address, setAddress] = useState('');
    const [phone, setPhone] = useState('');
    const [externalUrl, setExternalUrl] = useState('');
    const [imageFiles, setImageFiles] = useState<File[]>([]);
    const [imagePreviews, setImagePreviews] = useState<string[]>([]);
    const [saving, setSaving] = useState(false);
    const [isFirstTime, setIsFirstTime] = useState(false);
    const [checkingHistory, setCheckingHistory] = useState(true);

    // Check if user has previous rentals
    useEffect(() => {
        async function checkHistory() {
            try {
                const rentals = await getUserRentals(userId);
                setIsFirstTime(rentals.length === 0);
            } catch (error) {
                console.error('Error checking rental history:', error);
            } finally {
                setCheckingHistory(false);
            }
        }
        checkHistory();
    }, [userId]);

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || []);
        if (files.length === 0) return;

        const validFiles = files.filter(f => f.type.startsWith('image/') && f.size <= 5 * 1024 * 1024);

        if (validFiles.length + imageFiles.length > 3) {
            alert('Máximo 3 imágenes');
            return;
        }

        setImageFiles([...imageFiles, ...validFiles]);

        validFiles.forEach(file => {
            const reader = new FileReader();
            reader.onloadend = () => setImagePreviews(prev => [...prev, reader.result as string]);
            reader.readAsDataURL(file);
        });
    };

    const removeImage = (index: number) => {
        setImageFiles(imageFiles.filter((_, i) => i !== index));
        setImagePreviews(imagePreviews.filter((_, i) => i !== index));
    };

    const getPrice = (planKey: AdPlanType) => {
        const basePrice = AD_PLANS[planKey].price;
        return isFirstTime ? Math.round(basePrice / 2) : basePrice;
    };

    const formatPrice = (price: number) => {
        return new Intl.NumberFormat('es-CO', {
            style: 'currency',
            currency: 'COP',
            minimumFractionDigits: 0
        }).format(price);
    };

    const handleSubmit = async () => {
        if (!selectedType || !selectedPlan || !title || !description || !price || !phone || imageFiles.length === 0) {
            alert('Por favor completa todos los campos requeridos');
            return;
        }

        setSaving(true);
        try {
            // Upload images
            const imageUrls: string[] = [];
            for (const file of imageFiles) {
                const imageId = await uploadImage(file);
                imageUrls.push(getImageUrl(imageId));
            }

            // Create rental request
            await createRentalRequest({
                userId,
                userName,
                userPhone: phone,
                propertyType: selectedType,
                title,
                description,
                price: parseInt(price),
                address: address || undefined,
                images: imageUrls,
                externalUrl: externalUrl || undefined,
                planType: selectedPlan,
                planDays: AD_PLANS[selectedPlan].days,
                publicationPrice: getPrice(selectedPlan),
            });

            setStep(4);
            onSuccess();
        } catch (error: any) {
            console.error('Error creating rental:', error);
            alert(`❌ Error: ${error.message}`);
        } finally {
            setSaving(false);
        }
    };

    const typeIcons = {
        house: <Home size={32} />,
        apartment: <Building2 size={32} />,
        parking: <Car size={32} />,
        storage: <Package size={32} />,
    };

    if (checkingHistory) {
        return (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                <div className="bg-white dark:bg-gray-800 rounded-xl p-8 flex items-center gap-4">
                    <Loader2 className="animate-spin text-blue-600" size={32} />
                    <span className="text-gray-900 dark:text-white">Cargando...</span>
                </div>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-gray-800 rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                {/* Header */}
                {step !== 4 && (
                    <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4 flex justify-between items-center">
                        <div className="flex items-center gap-3">
                            <Home className="text-blue-600" size={28} />
                            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                                Publicar Arriendo
                            </h2>
                        </div>
                        <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                            <X size={24} />
                        </button>
                    </div>
                )}

                <div className="p-6">
                    {/* Step 1: Select Type */}
                    {step === 1 && (
                        <div className="space-y-6">
                            <div>
                                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                                    ¿Qué tipo de propiedad arriendas?
                                </h3>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                {(Object.keys(RENTAL_PROPERTY_TYPES) as RentalPropertyType[]).map((type) => {
                                    const isSelected = selectedType === type;
                                    return (
                                        <button
                                            key={type}
                                            onClick={() => setSelectedType(type)}
                                            className={`p-6 rounded-xl border-2 text-center transition-all ${isSelected
                                                ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                                                : 'border-gray-200 dark:border-gray-600 hover:border-blue-300'
                                                }`}
                                        >
                                            <div className={`mx-auto mb-3 ${isSelected ? 'text-blue-600' : 'text-gray-600 dark:text-gray-400'}`}>
                                                {typeIcons[type]}
                                            </div>
                                            <span className="text-4xl mb-2 block">{RENTAL_PROPERTY_TYPES[type].icon}</span>
                                            <span className={`font-semibold ${isSelected ? 'text-blue-600' : 'text-gray-900 dark:text-white'}`}>
                                                {RENTAL_PROPERTY_TYPES[type].name}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>

                            <button
                                onClick={() => setStep(2)}
                                disabled={!selectedType}
                                className="w-full py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            >
                                Continuar
                            </button>
                        </div>
                    )}

                    {/* Step 2: Select Plan */}
                    {step === 2 && (
                        <div className="space-y-6">
                            <button onClick={() => setStep(1)} className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                                ← Cambiar tipo
                            </button>

                            {isFirstTime && (
                                <div className="bg-gradient-to-r from-amber-50 to-yellow-50 dark:from-amber-900/30 dark:to-yellow-900/30 border border-amber-200 dark:border-amber-700 rounded-xl p-4 flex items-center gap-3">
                                    <Sparkles className="text-amber-500 flex-shrink-0" size={28} />
                                    <div>
                                        <p className="font-bold text-amber-800 dark:text-amber-300">
                                            🎉 ¡Primera publicación con 50% de descuento!
                                        </p>
                                        <p className="text-sm text-amber-700 dark:text-amber-400">
                                            Por ser tu primer arriendo, todos los planes tienen precio especial
                                        </p>
                                    </div>
                                </div>
                            )}

                            <div>
                                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                                    Elige el tiempo de publicación
                                </h3>
                            </div>

                            <div className="grid md:grid-cols-3 gap-4">
                                {(Object.keys(AD_PLANS) as AdPlanType[]).map((planKey) => {
                                    const plan = AD_PLANS[planKey];
                                    const isSelected = selectedPlan === planKey;
                                    const originalPrice = plan.price;
                                    const finalPrice = getPrice(planKey);
                                    return (
                                        <button
                                            key={planKey}
                                            onClick={() => setSelectedPlan(planKey)}
                                            className={`p-6 rounded-xl border-2 text-left transition-all ${isSelected
                                                ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                                                : 'border-gray-200 dark:border-gray-600 hover:border-blue-300'
                                                }`}
                                        >
                                            <div className="flex justify-between items-start mb-4">
                                                <span className={`text-lg font-bold ${isSelected ? 'text-blue-600' : 'text-gray-900 dark:text-white'}`}>
                                                    {plan.name}
                                                </span>
                                                {isSelected && <Check className="text-blue-600" size={20} />}
                                            </div>
                                            <div className="mb-2">
                                                {isFirstTime && (
                                                    <div className="text-lg text-gray-400 line-through">{formatPrice(originalPrice)}</div>
                                                )}
                                                <div className="text-3xl font-bold text-gray-900 dark:text-white">{formatPrice(finalPrice)}</div>
                                            </div>
                                            <div className="text-gray-600 dark:text-gray-400">{plan.days} días visible</div>
                                        </button>
                                    );
                                })}
                            </div>

                            <button
                                onClick={() => setStep(3)}
                                disabled={!selectedPlan}
                                className="w-full py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            >
                                Continuar
                            </button>
                        </div>
                    )}

                    {/* Step 3: Details */}
                    {step === 3 && (
                        <div className="space-y-5">
                            <button onClick={() => setStep(2)} className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                                ← Cambiar plan
                            </button>

                            {/* Summary */}
                            {selectedType && selectedPlan && (
                                <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg flex justify-between items-center">
                                    <span className="font-medium text-gray-900 dark:text-white">
                                        {RENTAL_PROPERTY_TYPES[selectedType].icon} {RENTAL_PROPERTY_TYPES[selectedType].name} - {AD_PLANS[selectedPlan].name}
                                        {isFirstTime && <span className="ml-2 text-sm text-amber-600">(50% OFF)</span>}
                                    </span>
                                    <span className="font-bold text-blue-600">{formatPrice(getPrice(selectedPlan))}</span>
                                </div>
                            )}

                            {/* Images */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                                    Fotos * (máximo 3)
                                </label>
                                <div className="grid grid-cols-3 gap-3">
                                    {imagePreviews.map((preview, index) => (
                                        <div key={index} className="relative">
                                            <img src={preview} alt={`Preview ${index + 1}`} className="w-full h-24 object-cover rounded-lg" />
                                            <button
                                                onClick={() => removeImage(index)}
                                                className="absolute -top-2 -right-2 bg-red-500 text-white p-1 rounded-full hover:bg-red-600"
                                            >
                                                <X size={14} />
                                            </button>
                                        </div>
                                    ))}
                                    {imageFiles.length < 3 && (
                                        <label className="flex items-center justify-center h-24 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg cursor-pointer hover:border-blue-500">
                                            <input type="file" accept="image/*" multiple onChange={handleImageChange} className="hidden" />
                                            <Upload className="text-gray-400" size={24} />
                                        </label>
                                    )}
                                </div>
                            </div>

                            {/* Title */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">Título *</label>
                                <input
                                    type="text"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    maxLength={100}
                                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white bg-white dark:bg-gray-700"
                                    placeholder="Ej: Apartamento 2 habitaciones con parqueadero"
                                />
                            </div>

                            {/* Description */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">Descripción *</label>
                                <textarea
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    maxLength={500}
                                    rows={3}
                                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white bg-white dark:bg-gray-700"
                                    placeholder="Describe tu propiedad..."
                                />
                            </div>

                            {/* Price & Address */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">Precio Mensual *</label>
                                    <input
                                        type="number"
                                        value={price}
                                        onChange={(e) => setPrice(e.target.value)}
                                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white bg-white dark:bg-gray-700"
                                        placeholder="500000"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">Sector/Ubicación</label>
                                    <input
                                        type="text"
                                        value={address}
                                        onChange={(e) => setAddress(e.target.value)}
                                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white bg-white dark:bg-gray-700"
                                        placeholder="Ej: Zona Norte"
                                    />
                                </div>
                            </div>

                            {/* Phone */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">WhatsApp de contacto *</label>
                                <input
                                    type="tel"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white bg-white dark:bg-gray-700"
                                    placeholder="3001234567"
                                />
                            </div>

                            {/* External URL */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                                    <Link2 className="inline mr-1" size={16} />
                                    Link externo (opcional)
                                </label>
                                <input
                                    type="url"
                                    value={externalUrl}
                                    onChange={(e) => setExternalUrl(e.target.value)}
                                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white bg-white dark:bg-gray-700"
                                    placeholder="https://metrocuadrado.com/..."
                                />
                                <p className="text-xs text-gray-500 mt-1">Si tienes el anuncio en Metrocuadrado, Fincaraíz, etc.</p>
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
                                    disabled={saving || !title || !description || !price || !phone || imageFiles.length === 0}
                                    className="flex-1 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
                                >
                                    {saving ? (
                                        <><Loader2 className="animate-spin" size={20} /> Publicando...</>
                                    ) : (
                                        <><Home size={20} /> Publicar Arriendo</>
                                    )}
                                </button>
                            </div>

                            {/* Info */}
                            <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg text-center">
                                <MessageCircle className="inline-block text-blue-600 mb-2" size={24} />
                                <p className="text-sm text-blue-800 dark:text-blue-300">
                                    Un administrador te contactará por <strong>WhatsApp</strong> para coordinar el pago y activar tu publicación.
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Step 4: Success */}
                    {step === 4 && (
                        <div className="text-center py-8 space-y-6">
                            <div className="w-20 h-20 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mx-auto">
                                <CheckCircle className="text-blue-600" size={48} />
                            </div>

                            <div>
                                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">¡Arriendo Publicado! 🏠</h2>
                                <p className="text-gray-600 dark:text-gray-400">Tu publicación ha sido registrada exitosamente</p>
                            </div>

                            <div className="bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 p-6 rounded-xl border border-blue-200 dark:border-blue-800">
                                <MessageCircle className="text-blue-600 mx-auto mb-3" size={36} />
                                <h3 className="font-bold text-blue-900 dark:text-blue-200 mb-2">¿Qué sigue?</h3>
                                <p className="text-blue-800 dark:text-blue-300 text-sm">
                                    Un administrador te contactará por <strong>WhatsApp</strong> para coordinar el pago.
                                    Una vez confirmado, tu arriendo será visible en la sección de Arriendos.
                                </p>
                            </div>

                            <button onClick={onClose} className="px-8 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors">
                                Entendido
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
