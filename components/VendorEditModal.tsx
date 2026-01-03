'use client';

import { useState, useEffect } from 'react';
import { X, Save, Loader2, Upload, Image as ImageIcon, Truck } from 'lucide-react';
import type { Vendor, Category, Subcategory, VendorSchedule, VendorExtendedInfo } from '@/lib/types';
import { getCategories, getSubcategoriesByCategory, uploadImage, getImageUrl } from '@/lib/api';
import { getVendorExtendedInfo, upsertVendorExtendedInfo, getDefaultSchedule, parseSchedule } from '@/lib/vendor-extended-api';
import VendorScheduleEditor from './VendorScheduleEditor';

interface VendorEditModalProps {
    vendor: Vendor;
    onClose: () => void;
    onSave: (updatedVendor: Partial<Vendor>) => Promise<void>;
}

export default function VendorEditModal({ vendor, onClose, onSave }: VendorEditModalProps) {
    const [saving, setSaving] = useState(false);
    const [categories, setCategories] = useState<Category[]>([]);
    const [subcategories, setSubcategories] = useState<Subcategory[]>([]);

    const [formData, setFormData] = useState({
        name: vendor.name,
        description: vendor.description,
        categoryId: vendor.categoryId,
        subcategoryId: vendor.subcategoryId,
        contactType: vendor.contactType,
        whatsappNumber: vendor.whatsappNumber || '',
        catalogUrl: vendor.catalogUrl || '',
        address: vendor.address || '',
        hours: vendor.hours || '',
        isActive: vendor.isActive,
    });

    const [logoFile, setLogoFile] = useState<File | null>(null);
    const [coverFile, setCoverFile] = useState<File | null>(null);
    const [logoPreview, setLogoPreview] = useState<string>(vendor.logo || '');
    const [coverPreview, setCoverPreview] = useState<string>(vendor.coverImage || '');

    // Extended Info State
    const [hasDelivery, setHasDelivery] = useState(false);
    const [deliveryFee, setDeliveryFee] = useState<number | ''>('');
    const [minDeliveryAmount, setMinDeliveryAmount] = useState<number | ''>('');
    const [schedule, setSchedule] = useState<VendorSchedule>(getDefaultSchedule());

    useEffect(() => {
        loadCategories();
        loadExtendedInfo();
    }, []);

    useEffect(() => {
        if (formData.categoryId) {
            loadSubcategories(formData.categoryId);
        }
    }, [formData.categoryId]);

    async function loadCategories() {
        try {
            const cats = await getCategories();
            setCategories(cats);
        } catch (error) {
            console.error('Error loading categories:', error);
        }
    }

    async function loadSubcategories(categoryId: string) {
        try {
            const subs = await getSubcategoriesByCategory(categoryId);
            setSubcategories(subs);
        } catch (error) {
            console.error('Error loading subcategories:', error);
        }
    }

    async function loadExtendedInfo() {
        try {
            const extended = await getVendorExtendedInfo(vendor.$id);
            if (extended) {
                setHasDelivery(extended.hasDelivery);
                setDeliveryFee(extended.deliveryFee || '');
                setMinDeliveryAmount(extended.minDeliveryAmount || '');
                setSchedule(parseSchedule(extended.schedule));
            }
        } catch (error) {
            console.error('Error loading extended info:', error);
        }
    }

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;

        if (type === 'checkbox') {
            const checked = (e.target as HTMLInputElement).checked;
            setFormData(prev => ({ ...prev, [name]: checked }));
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }
    };

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'logo' | 'cover') => {
        const file = e.target.files?.[0];
        if (file) {
            if (!file.type.startsWith('image/')) {
                alert('Por favor selecciona un archivo de imagen válido');
                return;
            }
            if (file.size > 5 * 1024 * 1024) {
                alert('La imagen no debe superar los 5MB');
                return;
            }

            if (type === 'logo') {
                setLogoFile(file);
                const reader = new FileReader();
                reader.onloadend = () => setLogoPreview(reader.result as string);
                reader.readAsDataURL(file);
            } else {
                setCoverFile(file);
                const reader = new FileReader();
                reader.onloadend = () => setCoverPreview(reader.result as string);
                reader.readAsDataURL(file);
            }
        }
    };

    const removeImage = (type: 'logo' | 'cover') => {
        if (type === 'logo') {
            setLogoFile(null);
            setLogoPreview(vendor.logo || '');
        } else {
            setCoverFile(null);
            setCoverPreview(vendor.coverImage || '');
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);

        try {
            // Upload new images if selected
            let logoUrl = vendor.logo;
            let coverUrl = vendor.coverImage;

            if (logoFile) {
                const logoId = await uploadImage(logoFile);
                logoUrl = getImageUrl(logoId);
            }

            if (coverFile) {
                const coverId = await uploadImage(coverFile);
                coverUrl = getImageUrl(coverId);
            }

            await onSave({
                ...formData,
                logo: logoUrl,
                coverImage: coverUrl,
            });

            // Save extended info
            await upsertVendorExtendedInfo(vendor.$id, {
                hasDelivery,
                deliveryFee: deliveryFee === '' ? undefined : Number(deliveryFee),
                minDeliveryAmount: minDeliveryAmount === '' ? undefined : Number(minDeliveryAmount),
                schedule: JSON.stringify(schedule),
            });

            onClose();
        } catch (error: any) {
            console.error('Error updating vendor:', error);
            alert(`❌ Error: ${error.message}`);
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
                    <h2 className="text-2xl font-bold text-gray-900">Editar Vendedor</h2>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-600 transition-colors"
                    >
                        <X size={24} />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    {/* Business Name */}
                    <div>
                        <label htmlFor="name" className="block text-sm font-semibold text-gray-900 mb-2">
                            Nombre del Negocio
                        </label>
                        <input
                            type="text"
                            id="name"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            required
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-black"
                        />
                    </div>

                    {/* Category */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="categoryId" className="block text-sm font-semibold text-gray-900 mb-2">
                                Categoría
                            </label>
                            <select
                                id="categoryId"
                                name="categoryId"
                                value={formData.categoryId}
                                onChange={handleChange}
                                required
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-black"
                            >
                                <option value="">Seleccionar...</option>
                                {categories.map(cat => (
                                    <option key={cat.$id} value={cat.$id}>{cat.name}</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label htmlFor="subcategoryId" className="block text-sm font-semibold text-gray-900 mb-2">
                                Subcategoría
                            </label>
                            <select
                                id="subcategoryId"
                                name="subcategoryId"
                                value={formData.subcategoryId}
                                onChange={handleChange}
                                disabled={!formData.categoryId}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-black disabled:bg-gray-100"
                            >
                                <option value="">Seleccionar...</option>
                                {subcategories.map(sub => (
                                    <option key={sub.$id} value={sub.$id}>{sub.name}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Description */}
                    <div>
                        <label htmlFor="description" className="block text-sm font-semibold text-gray-900 mb-2">
                            Descripción
                        </label>
                        <textarea
                            id="description"
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            required
                            rows={4}
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-black"
                        />
                    </div>

                    {/* Images */}
                    <div className="grid grid-cols-2 gap-4">
                        {/* Logo */}
                        <div>
                            <label className="block text-sm font-semibold text-gray-900 mb-2">Logo</label>
                            {!logoPreview ? (
                                <div className="relative">
                                    <input
                                        type="file"
                                        id="logo-upload"
                                        accept="image/*"
                                        onChange={(e) => handleImageChange(e, 'logo')}
                                        className="hidden"
                                    />
                                    <label
                                        htmlFor="logo-upload"
                                        className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-emerald-500"
                                    >
                                        <Upload className="text-gray-400 mb-2" size={24} />
                                        <span className="text-sm text-gray-600">Subir logo</span>
                                    </label>
                                </div>
                            ) : (
                                <div className="relative w-full h-32">
                                    <img
                                        src={logoPreview}
                                        alt="Logo"
                                        className="w-full h-full object-cover rounded-lg border-2 border-gray-200"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => removeImage('logo')}
                                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1"
                                    >
                                        <X size={16} />
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* Cover */}
                        <div>
                            <label className="block text-sm font-semibold text-gray-900 mb-2">Portada</label>
                            {!coverPreview ? (
                                <div className="relative">
                                    <input
                                        type="file"
                                        id="cover-upload"
                                        accept="image/*"
                                        onChange={(e) => handleImageChange(e, 'cover')}
                                        className="hidden"
                                    />
                                    <label
                                        htmlFor="cover-upload"
                                        className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-emerald-500"
                                    >
                                        <ImageIcon className="text-gray-400 mb-2" size={24} />
                                        <span className="text-sm text-gray-600">Subir portada</span>
                                    </label>
                                </div>
                            ) : (
                                <div className="relative w-full h-32">
                                    <img
                                        src={coverPreview}
                                        alt="Cover"
                                        className="w-full h-full object-cover rounded-lg border-2 border-gray-200"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => removeImage('cover')}
                                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1"
                                    >
                                        <X size={16} />
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Contact Type */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-900 mb-3">
                            Tipo de Contacto
                        </label>
                        <div className="grid grid-cols-2 gap-3">
                            <label className="flex items-center p-4 border-2 border-gray-200 rounded-lg cursor-pointer hover:border-emerald-500">
                                <input
                                    type="radio"
                                    name="contactType"
                                    value="whatsapp"
                                    checked={formData.contactType === 'whatsapp'}
                                    onChange={handleChange}
                                    className="text-emerald-600"
                                />
                                <span className="ml-3 text-gray-900 font-medium">WhatsApp</span>
                            </label>
                            <label className="flex items-center p-4 border-2 border-gray-200 rounded-lg cursor-pointer hover:border-emerald-500">
                                <input
                                    type="radio"
                                    name="contactType"
                                    value="digital_catalog"
                                    checked={formData.contactType === 'digital_catalog'}
                                    onChange={handleChange}
                                    className="text-emerald-600"
                                />
                                <span className="ml-3 text-gray-900 font-medium">Catálogo Digital</span>
                            </label>
                        </div>
                    </div>

                    {/* Contact Details */}
                    {formData.contactType === 'whatsapp' ? (
                        <div>
                            <label htmlFor="whatsappNumber" className="block text-sm font-semibold text-gray-900 mb-2">
                                Número de WhatsApp
                            </label>
                            <input
                                type="tel"
                                id="whatsappNumber"
                                name="whatsappNumber"
                                value={formData.whatsappNumber}
                                onChange={handleChange}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 text-black"
                                placeholder="3001234567"
                            />
                        </div>
                    ) : (
                        <div>
                            <label htmlFor="catalogUrl" className="block text-sm font-semibold text-gray-900 mb-2">
                                URL del Catálogo
                            </label>
                            <input
                                type="url"
                                id="catalogUrl"
                                name="catalogUrl"
                                value={formData.catalogUrl}
                                onChange={handleChange}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 text-black"
                                placeholder="https://..."
                            />
                        </div>
                    )}

                    {/* Address & Hours */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="address" className="block text-sm font-semibold text-gray-900 mb-2">
                                Dirección
                            </label>
                            <input
                                type="text"
                                id="address"
                                name="address"
                                value={formData.address}
                                onChange={handleChange}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 text-black"
                                placeholder="Calle 123 #45-67"
                            />
                        </div>

                        <div>
                            <label htmlFor="hours" className="block text-sm font-semibold text-gray-900 mb-2">
                                Horario
                            </label>
                            <input
                                type="text"
                                id="hours"
                                name="hours"
                                value={formData.hours}
                                onChange={handleChange}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 text-black"
                                placeholder="Lun-Vie 9:00-18:00"
                            />
                        </div>
                    </div>

                    {/* Active Status */}
                    <div>
                        <label className="flex items-center">
                            <input
                                type="checkbox"
                                name="isActive"
                                checked={formData.isActive}
                                onChange={handleChange}
                                className="w-5 h-5 text-emerald-600 rounded focus:ring-emerald-500"
                            />
                            <span className="ml-3 text-gray-900 font-semibold">Vendedor activo</span>
                        </label>
                    </div>

                    {/* Extended Info Section */}
                    <div className="border-t border-gray-200 pt-6">
                        <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                            <Truck className="text-emerald-600" size={24} />
                            Información de Servicio
                        </h3>

                        {/* Delivery Toggle */}
                        <div className="mb-4">
                            <label className="flex items-center gap-3 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={hasDelivery}
                                    onChange={(e) => setHasDelivery(e.target.checked)}
                                    className="w-5 h-5 text-emerald-600 border-gray-300 rounded focus:ring-emerald-500"
                                />
                                <span className="font-semibold text-gray-900">¿Ofrece servicio a domicilio?</span>
                            </label>
                        </div>

                        {/*  Delivery Details */}
                        {hasDelivery && (
                            <div className="grid md:grid-cols-2 gap-4 mb-4 pl-8 border-l-4 border-emerald-200">
                                <div>
                                    <label htmlFor="deliveryFee" className="block text-sm font-semibold text-gray-900 mb-2">
                                        Costo de Domicilio (COP)
                                    </label>
                                    <input
                                        type="number"
                                        id="deliveryFee"
                                        value={deliveryFee}
                                        onChange={(e) => setDeliveryFee(e.target.value === '' ? '' : Number(e.target.value))}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 text-black"
                                        placeholder="5000"
                                        min="0"
                                    />
                                </div>
                                <div>
                                    <label htmlFor="minDeliveryAmount" className="block text-sm font-semibold text-gray-900 mb-2">
                                        Pedido Mínimo (COP)
                                    </label>
                                    <input
                                        type="number"
                                        id="minDeliveryAmount"
                                        value={minDeliveryAmount}
                                        onChange={(e) => setMinDeliveryAmount(e.target.value === '' ? '' : Number(e.target.value))}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 text-black"
                                        placeholder="20000"
                                        min="0"
                                    />
                                </div>
                            </div>
                        )}

                        {/* Schedule Editor */}
                        <div className="bg-gray-50 p-4 rounded-lg">
                            <VendorScheduleEditor
                                schedule={schedule}
                                onChange={setSchedule}
                            />
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            disabled={saving}
                            className="px-6 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium disabled:opacity-50 flex items-center gap-2"
                        >
                            {saving ? (
                                <>
                                    <Loader2 className="animate-spin" size={20} />
                                    Guardando...
                                </>
                            ) : (
                                <>
                                    <Save size={20} />
                                    Guardar Cambios
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
