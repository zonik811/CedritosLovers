'use client';

import { useState, useEffect } from 'react';
import { X, ShoppingBag, Upload, Loader2, Check, CheckCircle, MessageCircle, Sparkles, Link2 } from 'lucide-react';
import { AD_PLANS, CLASSIFIED_CATEGORIES, CLASSIFIED_CONDITIONS } from '@/lib/types';
import type { AdPlanType, ClassifiedCategory, ClassifiedCondition } from '@/lib/types';
import { createClassifiedRequest, getUserClassifieds } from '@/lib/classifieds-api';
import { uploadImage, getImageUrl } from '@/lib/api';

interface ClassifiedRequestModalProps {
    userId: string;
    userName: string;
    onClose: () => void;
    onSuccess: () => void;
}

export default function ClassifiedRequestModal({
    userId,
    userName,
    onClose,
    onSuccess
}: ClassifiedRequestModalProps) {
    const [step, setStep] = useState(1); // 1: category, 2: plan, 3: details, 4: success
    const [selectedCategory, setSelectedCategory] = useState<ClassifiedCategory | null>(null);
    const [selectedCondition, setSelectedCondition] = useState<ClassifiedCondition>('good');
    const [selectedPlan, setSelectedPlan] = useState<AdPlanType | null>(null);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [price, setPrice] = useState('');
    const [phone, setPhone] = useState('');
    const [externalUrl, setExternalUrl] = useState('');
    const [imageFiles, setImageFiles] = useState<File[]>([]);
    const [imagePreviews, setImagePreviews] = useState<string[]>([]);
    const [saving, setSaving] = useState(false);
    const [isFirstTime, setIsFirstTime] = useState(false);
    const [checkingHistory, setCheckingHistory] = useState(true);

    useEffect(() => {
        async function checkHistory() {
            try {
                const items = await getUserClassifieds(userId);
                setIsFirstTime(items.length === 0);
            } catch (error) {
                console.error('Error checking classified history:', error);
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
        if (!selectedCategory || !selectedPlan || !title || !description || !price || !phone || imageFiles.length === 0) {
            alert('Por favor completa todos los campos requeridos');
            return;
        }

        setSaving(true);
        try {
            const imageUrls: string[] = [];
            for (const file of imageFiles) {
                const imageId = await uploadImage(file);
                imageUrls.push(getImageUrl(imageId));
            }

            await createClassifiedRequest({
                userId,
                userName,
                userPhone: phone,
                category: selectedCategory,
                title,
                description,
                price: parseInt(price),
                condition: selectedCondition,
                images: imageUrls,
                externalUrl: externalUrl || undefined,
                planType: selectedPlan,
                planDays: AD_PLANS[selectedPlan].days,
                publicationPrice: getPrice(selectedPlan),
            });

            setStep(4);
            onSuccess();
        } catch (error: any) {
            console.error('Error creating classified:', error);
            alert(`❌ Error: ${error.message}`);
        } finally {
            setSaving(false);
        }
    };

    if (checkingHistory) {
        return (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                <div className="bg-white dark:bg-gray-800 rounded-xl p-8 flex items-center gap-4">
                    <Loader2 className="animate-spin text-purple-600" size={32} />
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
                            <ShoppingBag className="text-purple-600" size={28} />
                            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                                Publicar Artículo
                            </h2>
                        </div>
                        <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                            <X size={24} />
                        </button>
                    </div>
                )}

                <div className="p-6">
                    {/* Step 1: Select Category */}
                    {step === 1 && (
                        <div className="space-y-6">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                ¿Qué tipo de artículo vendes?
                            </h3>

                            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                {(Object.keys(CLASSIFIED_CATEGORIES) as ClassifiedCategory[]).map((cat) => {
                                    const isSelected = selectedCategory === cat;
                                    return (
                                        <button
                                            key={cat}
                                            onClick={() => setSelectedCategory(cat)}
                                            className={`p-4 rounded-xl border-2 text-center transition-all ${isSelected
                                                ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20'
                                                : 'border-gray-200 dark:border-gray-600 hover:border-purple-300'
                                                }`}
                                        >
                                            <span className="text-3xl block mb-1">{CLASSIFIED_CATEGORIES[cat].icon}</span>
                                            <span className={`text-sm font-medium ${isSelected ? 'text-purple-600' : 'text-gray-700 dark:text-gray-300'}`}>
                                                {CLASSIFIED_CATEGORIES[cat].name}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>

                            <button
                                onClick={() => setStep(2)}
                                disabled={!selectedCategory}
                                className="w-full py-3 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            >
                                Continuar
                            </button>
                        </div>
                    )}

                    {/* Step 2: Select Plan */}
                    {step === 2 && (
                        <div className="space-y-6">
                            <button onClick={() => setStep(1)} className="text-purple-600 hover:text-purple-700 text-sm font-medium">
                                ← Cambiar categoría
                            </button>

                            {isFirstTime && (
                                <div className="bg-gradient-to-r from-amber-50 to-yellow-50 dark:from-amber-900/30 dark:to-yellow-900/30 border border-amber-200 dark:border-amber-700 rounded-xl p-4 flex items-center gap-3">
                                    <Sparkles className="text-amber-500 flex-shrink-0" size={28} />
                                    <div>
                                        <p className="font-bold text-amber-800 dark:text-amber-300">
                                            🎉 ¡Primera publicación con 50% de descuento!
                                        </p>
                                        <p className="text-sm text-amber-700 dark:text-amber-400">
                                            Por ser tu primer artículo, todos los planes tienen precio especial
                                        </p>
                                    </div>
                                </div>
                            )}

                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                Elige el tiempo de publicación
                            </h3>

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
                                            className={`p-5 rounded-xl border-2 text-left transition-all ${isSelected
                                                ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20'
                                                : 'border-gray-200 dark:border-gray-600 hover:border-purple-300'
                                                }`}
                                        >
                                            <div className="flex justify-between items-start mb-3">
                                                <span className={`font-bold ${isSelected ? 'text-purple-600' : 'text-gray-900 dark:text-white'}`}>
                                                    {plan.name}
                                                </span>
                                                {isSelected && <Check className="text-purple-600" size={18} />}
                                            </div>
                                            <div className="mb-1">
                                                {isFirstTime && <div className="text-sm text-gray-400 line-through">{formatPrice(originalPrice)}</div>}
                                                <div className="text-2xl font-bold text-gray-900 dark:text-white">{formatPrice(finalPrice)}</div>
                                            </div>
                                            <div className="text-sm text-gray-500">{plan.days} días visible</div>
                                        </button>
                                    );
                                })}
                            </div>

                            <button
                                onClick={() => setStep(3)}
                                disabled={!selectedPlan}
                                className="w-full py-3 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            >
                                Continuar
                            </button>
                        </div>
                    )}

                    {/* Step 3: Details */}
                    {step === 3 && (
                        <div className="space-y-4">
                            <button onClick={() => setStep(2)} className="text-purple-600 hover:text-purple-700 text-sm font-medium">
                                ← Cambiar plan
                            </button>

                            {/* Summary */}
                            {selectedCategory && selectedPlan && (
                                <div className="bg-purple-50 dark:bg-purple-900/20 p-3 rounded-lg flex justify-between items-center text-sm">
                                    <span className="font-medium text-gray-900 dark:text-white">
                                        {CLASSIFIED_CATEGORIES[selectedCategory].icon} {CLASSIFIED_CATEGORIES[selectedCategory].name} - {AD_PLANS[selectedPlan].name}
                                        {isFirstTime && <span className="ml-2 text-amber-600">(50% OFF)</span>}
                                    </span>
                                    <span className="font-bold text-purple-600">{formatPrice(getPrice(selectedPlan))}</span>
                                </div>
                            )}

                            {/* Images */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">Fotos * (máx 3)</label>
                                <div className="grid grid-cols-3 gap-2">
                                    {imagePreviews.map((preview, index) => (
                                        <div key={index} className="relative">
                                            <img src={preview} alt={`Preview ${index + 1}`} className="w-full h-20 object-cover rounded-lg" />
                                            <button onClick={() => removeImage(index)} className="absolute -top-1 -right-1 bg-red-500 text-white p-1 rounded-full text-xs"><X size={12} /></button>
                                        </div>
                                    ))}
                                    {imageFiles.length < 3 && (
                                        <label className="flex items-center justify-center h-20 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg cursor-pointer hover:border-purple-500">
                                            <input type="file" accept="image/*" multiple onChange={handleImageChange} className="hidden" />
                                            <Upload className="text-gray-400" size={20} />
                                        </label>
                                    )}
                                </div>
                            </div>

                            {/* Title */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-1">Título *</label>
                                <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={100}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 text-gray-900 dark:text-white bg-white dark:bg-gray-700 text-sm"
                                    placeholder="Ej: iPhone 13 Pro Max 256GB" />
                            </div>

                            {/* Description */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-1">Descripción *</label>
                                <textarea value={description} onChange={(e) => setDescription(e.target.value)} maxLength={500} rows={2}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 text-gray-900 dark:text-white bg-white dark:bg-gray-700 text-sm"
                                    placeholder="Describe tu artículo..." />
                            </div>

                            {/* Price & Condition */}
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-1">Precio *</label>
                                    <input type="number" value={price} onChange={(e) => setPrice(e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 text-gray-900 dark:text-white bg-white dark:bg-gray-700 text-sm"
                                        placeholder="500000" />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-1">Estado</label>
                                    <select value={selectedCondition} onChange={(e) => setSelectedCondition(e.target.value as ClassifiedCondition)}
                                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 text-gray-900 dark:text-white bg-white dark:bg-gray-700 text-sm">
                                        {(Object.keys(CLASSIFIED_CONDITIONS) as ClassifiedCondition[]).map((cond) => (
                                            <option key={cond} value={cond}>{CLASSIFIED_CONDITIONS[cond].name}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {/* Phone */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-1">WhatsApp *</label>
                                <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 text-gray-900 dark:text-white bg-white dark:bg-gray-700 text-sm"
                                    placeholder="3001234567" />
                            </div>

                            {/* External URL */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-1">
                                    <Link2 className="inline mr-1" size={14} />Link externo (opcional)
                                </label>
                                <input type="url" value={externalUrl} onChange={(e) => setExternalUrl(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 text-gray-900 dark:text-white bg-white dark:bg-gray-700 text-sm"
                                    placeholder="https://mercadolibre.com/..." />
                            </div>

                            {/* Submit */}
                            <div className="flex gap-2 pt-2">
                                <button onClick={onClose} className="flex-1 py-2 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 text-sm">Cancelar</button>
                                <button onClick={handleSubmit} disabled={saving || !title || !description || !price || !phone || imageFiles.length === 0}
                                    className="flex-1 py-2 bg-purple-600 text-white rounded-lg font-medium hover:bg-purple-700 disabled:opacity-50 flex items-center justify-center gap-1 text-sm">
                                    {saving ? <><Loader2 className="animate-spin" size={16} /> Publicando...</> : <><ShoppingBag size={16} /> Publicar</>}
                                </button>
                            </div>

                            <div className="bg-purple-50 dark:bg-purple-900/20 p-3 rounded-lg text-center">
                                <MessageCircle className="inline-block text-purple-600 mb-1" size={20} />
                                <p className="text-xs text-purple-800 dark:text-purple-300">
                                    Un administrador te contactará por <strong>WhatsApp</strong> para coordinar el pago.
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Step 4: Success */}
                    {step === 4 && (
                        <div className="text-center py-8 space-y-6">
                            <div className="w-20 h-20 bg-purple-100 dark:bg-purple-900/30 rounded-full flex items-center justify-center mx-auto">
                                <CheckCircle className="text-purple-600" size={48} />
                            </div>
                            <div>
                                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">¡Artículo Publicado! 🛒</h2>
                                <p className="text-gray-600 dark:text-gray-400">Tu publicación ha sido registrada</p>
                            </div>
                            <div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 p-5 rounded-xl border border-purple-200 dark:border-purple-800">
                                <MessageCircle className="text-purple-600 mx-auto mb-2" size={32} />
                                <h3 className="font-bold text-purple-900 dark:text-purple-200 mb-1">¿Qué sigue?</h3>
                                <p className="text-purple-800 dark:text-purple-300 text-sm">
                                    Un administrador te contactará por <strong>WhatsApp</strong> para coordinar el pago y activar tu publicación.
                                </p>
                            </div>
                            <button onClick={onClose} className="px-8 py-3 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700">Entendido</button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
