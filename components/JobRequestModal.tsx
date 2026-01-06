'use client';

import { useState, useEffect } from 'react';
import { X, Briefcase, Loader2, Check, CheckCircle, MessageCircle, Sparkles } from 'lucide-react';
import { JOB_TYPES, JOB_PLANS } from '@/lib/types';
import type { AdPlanType, JobType, Vendor } from '@/lib/types';
import { createJobRequest, getVendorJobs } from '@/lib/jobs-api';
import { getImageUrl } from '@/lib/api';

interface JobRequestModalProps {
    vendor: Vendor;
    onClose: () => void;
    onSuccess: () => void;
}

export default function JobRequestModal({ vendor, onClose, onSuccess }: JobRequestModalProps) {
    const [step, setStep] = useState(1); // 1: type, 2: plan, 3: details, 4: success
    const [selectedType, setSelectedType] = useState<JobType | null>(null);
    const [selectedPlan, setSelectedPlan] = useState<AdPlanType | null>(null);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [salary, setSalary] = useState('');
    const [location, setLocation] = useState('');
    const [requirements, setRequirements] = useState('');
    const [phone, setPhone] = useState(vendor.whatsappNumber || '');
    const [email, setEmail] = useState('');
    const [saving, setSaving] = useState(false);
    const [isFirstTime, setIsFirstTime] = useState(false);
    const [checkingHistory, setCheckingHistory] = useState(true);

    useEffect(() => {
        async function checkHistory() {
            try {
                const jobs = await getVendorJobs(vendor.$id);
                setIsFirstTime(jobs.length === 0);
            } catch (error) {
                console.error('Error checking job history:', error);
            } finally {
                setCheckingHistory(false);
            }
        }
        checkHistory();
    }, [vendor.$id]);

    const getPrice = (planKey: AdPlanType) => {
        const basePrice = JOB_PLANS[planKey].price;
        return isFirstTime ? Math.round(basePrice / 2) : basePrice;
    };

    const formatPrice = (price: number) => {
        return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0 }).format(price);
    };

    const handleSubmit = async () => {
        if (!selectedType || !selectedPlan || !title || !description || !phone) {
            alert('Por favor completa todos los campos requeridos');
            return;
        }

        setSaving(true);
        try {
            await createJobRequest({
                vendorId: vendor.$id,
                vendorName: vendor.name,
                vendorImage: vendor.logo ? getImageUrl(vendor.logo) : undefined,
                title,
                description,
                jobType: selectedType,
                salary: salary || undefined,
                location: location || undefined,
                requirements: requirements || undefined,
                contactPhone: phone,
                contactEmail: email || undefined,
                planType: selectedPlan,
                planDays: JOB_PLANS[selectedPlan].days,
                publicationPrice: getPrice(selectedPlan),
            });

            setStep(4);
            onSuccess();
        } catch (error: any) {
            console.error('Error creating job:', error);
            alert(`❌ Error: ${error.message}`);
        } finally {
            setSaving(false);
        }
    };

    if (checkingHistory) {
        return (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                <div className="bg-white dark:bg-gray-800 rounded-xl p-8 flex items-center gap-4">
                    <Loader2 className="animate-spin text-emerald-600" size={32} />
                    <span className="text-gray-900 dark:text-white">Cargando...</span>
                </div>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-gray-800 rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                {step !== 4 && (
                    <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4 flex justify-between items-center">
                        <div className="flex items-center gap-3">
                            <Briefcase className="text-emerald-600" size={28} />
                            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Publicar Empleo</h2>
                        </div>
                        <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X size={24} /></button>
                    </div>
                )}

                <div className="p-6">
                    {/* Step 1: Job Type */}
                    {step === 1 && (
                        <div className="space-y-6">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">¿Qué tipo de empleo ofreces?</h3>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                {(Object.keys(JOB_TYPES) as JobType[]).map((type) => {
                                    const isSelected = selectedType === type;
                                    return (
                                        <button key={type} onClick={() => setSelectedType(type)}
                                            className={`p-4 rounded-xl border-2 text-center transition-all ${isSelected
                                                ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20'
                                                : 'border-gray-200 dark:border-gray-600 hover:border-emerald-300'}`}>
                                            <span className="text-3xl block mb-1">{JOB_TYPES[type].icon}</span>
                                            <span className={`text-sm font-medium ${isSelected ? 'text-emerald-600' : 'text-gray-700 dark:text-gray-300'}`}>
                                                {JOB_TYPES[type].name}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                            <button onClick={() => setStep(2)} disabled={!selectedType}
                                className="w-full py-3 bg-emerald-600 text-white rounded-lg font-semibold hover:bg-emerald-700 disabled:opacity-50">
                                Continuar
                            </button>
                        </div>
                    )}

                    {/* Step 2: Plan */}
                    {step === 2 && (
                        <div className="space-y-6">
                            <button onClick={() => setStep(1)} className="text-emerald-600 text-sm font-medium">← Cambiar tipo</button>

                            {isFirstTime && (
                                <div className="bg-gradient-to-r from-amber-50 to-yellow-50 dark:from-amber-900/30 dark:to-yellow-900/30 border border-amber-200 dark:border-amber-700 rounded-xl p-4 flex items-center gap-3">
                                    <Sparkles className="text-amber-500 flex-shrink-0" size={28} />
                                    <div>
                                        <p className="font-bold text-amber-800 dark:text-amber-300">🎉 ¡Primera publicación con 50% de descuento!</p>
                                        <p className="text-sm text-amber-700 dark:text-amber-400">Por ser tu primer empleo, todos los planes tienen precio especial</p>
                                    </div>
                                </div>
                            )}

                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Elige el tiempo de publicación</h3>
                            <div className="grid md:grid-cols-3 gap-4">
                                {(Object.keys(JOB_PLANS) as AdPlanType[]).map((planKey) => {
                                    const plan = JOB_PLANS[planKey];
                                    const isSelected = selectedPlan === planKey;
                                    return (
                                        <button key={planKey} onClick={() => setSelectedPlan(planKey)}
                                            className={`p-5 rounded-xl border-2 text-left transition-all ${isSelected
                                                ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20'
                                                : 'border-gray-200 dark:border-gray-600 hover:border-emerald-300'}`}>
                                            <div className="flex justify-between items-start mb-3">
                                                <span className={`font-bold ${isSelected ? 'text-emerald-600' : 'text-gray-900 dark:text-white'}`}>{plan.name}</span>
                                                {isSelected && <Check className="text-emerald-600" size={18} />}
                                            </div>
                                            <div className="mb-1">
                                                {isFirstTime && <div className="text-sm text-gray-400 line-through">{formatPrice(plan.price)}</div>}
                                                <div className="text-2xl font-bold text-gray-900 dark:text-white">{formatPrice(getPrice(planKey))}</div>
                                            </div>
                                            <div className="text-sm text-gray-500">{plan.days} días visible</div>
                                        </button>
                                    );
                                })}
                            </div>
                            <button onClick={() => setStep(3)} disabled={!selectedPlan}
                                className="w-full py-3 bg-emerald-600 text-white rounded-lg font-semibold hover:bg-emerald-700 disabled:opacity-50">
                                Continuar
                            </button>
                        </div>
                    )}

                    {/* Step 3: Details */}
                    {step === 3 && (
                        <div className="space-y-4">
                            <button onClick={() => setStep(2)} className="text-emerald-600 text-sm font-medium">← Cambiar plan</button>

                            {selectedType && selectedPlan && (
                                <div className="bg-emerald-50 dark:bg-emerald-900/20 p-3 rounded-lg flex justify-between items-center text-sm">
                                    <span className="font-medium text-gray-900 dark:text-white">
                                        {JOB_TYPES[selectedType].icon} {JOB_TYPES[selectedType].name} - {JOB_PLANS[selectedPlan].name}
                                        {isFirstTime && <span className="ml-2 text-amber-600">(50% OFF)</span>}
                                    </span>
                                    <span className="font-bold text-emerald-600">{formatPrice(getPrice(selectedPlan))}</span>
                                </div>
                            )}

                            <div>
                                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-1">Título del puesto *</label>
                                <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={100}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-emerald-500 text-gray-900 dark:text-white bg-white dark:bg-gray-700 text-sm"
                                    placeholder="Ej: Vendedor con experiencia" />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-1">Descripción *</label>
                                <textarea value={description} onChange={(e) => setDescription(e.target.value)} maxLength={1000} rows={3}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-emerald-500 text-gray-900 dark:text-white bg-white dark:bg-gray-700 text-sm"
                                    placeholder="Describe el puesto..." />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-1">Salario</label>
                                    <input type="text" value={salary} onChange={(e) => setSalary(e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-emerald-500 text-gray-900 dark:text-white bg-white dark:bg-gray-700 text-sm"
                                        placeholder="Ej: $1.500.000" />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-1">Ubicación</label>
                                    <input type="text" value={location} onChange={(e) => setLocation(e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-emerald-500 text-gray-900 dark:text-white bg-white dark:bg-gray-700 text-sm"
                                        placeholder="Ej: Zona Norte" />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-1">Requisitos</label>
                                <textarea value={requirements} onChange={(e) => setRequirements(e.target.value)} maxLength={500} rows={2}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-emerald-500 text-gray-900 dark:text-white bg-white dark:bg-gray-700 text-sm"
                                    placeholder="Experiencia, estudios, etc." />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-1">WhatsApp *</label>
                                    <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-emerald-500 text-gray-900 dark:text-white bg-white dark:bg-gray-700 text-sm"
                                        placeholder="3001234567" />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-1">Email</label>
                                    <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-emerald-500 text-gray-900 dark:text-white bg-white dark:bg-gray-700 text-sm"
                                        placeholder="contacto@ejemplo.com" />
                                </div>
                            </div>

                            <div className="flex gap-2 pt-2">
                                <button onClick={onClose} className="flex-1 py-2 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 text-sm">Cancelar</button>
                                <button onClick={handleSubmit} disabled={saving || !title || !description || !phone}
                                    className="flex-1 py-2 bg-emerald-600 text-white rounded-lg font-medium hover:bg-emerald-700 disabled:opacity-50 flex items-center justify-center gap-1 text-sm">
                                    {saving ? <><Loader2 className="animate-spin" size={16} /> Publicando...</> : <><Briefcase size={16} /> Publicar</>}
                                </button>
                            </div>

                            <div className="bg-emerald-50 dark:bg-emerald-900/20 p-3 rounded-lg text-center">
                                <MessageCircle className="inline-block text-emerald-600 mb-1" size={20} />
                                <p className="text-xs text-emerald-800 dark:text-emerald-300">
                                    Un administrador te contactará por <strong>WhatsApp</strong> para coordinar el pago.
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Step 4: Success */}
                    {step === 4 && (
                        <div className="text-center py-8 space-y-6">
                            <div className="w-20 h-20 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center mx-auto">
                                <CheckCircle className="text-emerald-600" size={48} />
                            </div>
                            <div>
                                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">¡Empleo Publicado! 💼</h2>
                                <p className="text-gray-600 dark:text-gray-400">Tu oferta ha sido registrada</p>
                            </div>
                            <div className="bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20 p-5 rounded-xl border border-emerald-200 dark:border-emerald-800">
                                <MessageCircle className="text-emerald-600 mx-auto mb-2" size={32} />
                                <h3 className="font-bold text-emerald-900 dark:text-emerald-200 mb-1">¿Qué sigue?</h3>
                                <p className="text-emerald-800 dark:text-emerald-300 text-sm">
                                    Un administrador te contactará por <strong>WhatsApp</strong> para coordinar el pago y activar tu publicación.
                                </p>
                            </div>
                            <button onClick={onClose} className="px-8 py-3 bg-emerald-600 text-white rounded-lg font-semibold hover:bg-emerald-700">Entendido</button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
