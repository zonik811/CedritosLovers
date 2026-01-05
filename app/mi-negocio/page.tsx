'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { databases, DATABASE_ID, COLLECTION_IDS } from '@/lib/appwrite';
import { getVendorsByUserId, updateVendor, uploadImage, getImageUrl } from '@/lib/api';
import { getVendorExtendedInfo, upsertVendorExtendedInfo, getDefaultSchedule, parseSchedule } from '@/lib/vendor-extended-api';
import { getVendorAdvertisements } from '@/lib/advertisements-api';
import type { Vendor, ContactType, VendorSchedule, VendorExtendedInfo, Advertisement, AD_PLANS } from '@/lib/types';
import { Loader2, Store, Save, Upload, X, Image as ImageIcon, Truck, Plus, ArrowLeft, Check, Megaphone, Clock, CheckCircle, XCircle } from 'lucide-react';
import VendorScheduleEditor from '@/components/VendorScheduleEditor';
import AdvertisementRequestModal from '@/components/AdvertisementRequestModal';
import Link from 'next/link';

export default function MiNegocioPage() {
    const router = useRouter();
    const { user, loading: authLoading } = useAuth();

    // Multi-business support
    const [vendors, setVendors] = useState<Vendor[]>([]);
    const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(null);
    const [showSelector, setShowSelector] = useState(false);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [userRole, setUserRole] = useState<string | null>(null);

    const [formData, setFormData] = useState({
        description: '',
        contactType: 'whatsapp' as ContactType,
        whatsappNumber: '',
        catalogUrl: '',
        address: '',
        hours: '',
    });

    const [logoFile, setLogoFile] = useState<File | null>(null);
    const [coverFile, setCoverFile] = useState<File | null>(null);
    const [logoPreview, setLogoPreview] = useState<string>('');
    const [coverPreview, setCoverPreview] = useState<string>('');

    // Extended Info State
    const [extendedInfo, setExtendedInfo] = useState<VendorExtendedInfo | null>(null);
    const [hasDelivery, setHasDelivery] = useState(false);
    const [deliveryFee, setDeliveryFee] = useState<number | ''>('');
    const [minDeliveryAmount, setMinDeliveryAmount] = useState<number | ''>('');
    const [schedule, setSchedule] = useState<VendorSchedule>(getDefaultSchedule());

    // Advertisement State
    const [showAdModal, setShowAdModal] = useState(false);
    const [vendorAds, setVendorAds] = useState<Advertisement[]>([]);

    useEffect(() => {
        if (!authLoading && !user) {
            router.push('/login');
        }
    }, [user, authLoading, router]);

    useEffect(() => {
        async function loadVendorData() {
            if (user) {
                try {
                    // Check user role
                    const profile = await databases.getDocument(
                        DATABASE_ID,
                        COLLECTION_IDS.USERS,
                        user.$id
                    );
                    setUserRole(profile.role);

                    if (profile.role !== 'entrepreneur') {
                        alert('Esta página es solo para emprendedores');
                        router.push('/');
                        return;
                    }

                    // Load ALL vendors for this user
                    const vendorsData = await getVendorsByUserId(user.$id);
                    setVendors(vendorsData);

                    if (vendorsData.length === 0) {
                        // No vendors - show CTA
                        setShowSelector(false);
                        setSelectedVendor(null);
                    } else if (vendorsData.length === 1) {
                        // Single vendor - auto-select
                        await selectVendor(vendorsData[0]);
                    } else {
                        // Multiple vendors - show selector
                        setShowSelector(true);
                    }

                } catch (error) {
                    console.error('Error loading vendor data:', error);
                } finally {
                    setLoading(false);
                }
            }
        }

        loadVendorData();
    }, [user, router]);

    async function selectVendor(vendor: Vendor) {
        setSelectedVendor(vendor);
        setShowSelector(false);

        setFormData({
            description: vendor.description,
            contactType: vendor.contactType,
            whatsappNumber: vendor.whatsappNumber || '',
            catalogUrl: vendor.catalogUrl || '',
            address: vendor.address || '',
            hours: vendor.hours || '',
        });

        if (vendor.logo) setLogoPreview(vendor.logo);
        else setLogoPreview('');

        if (vendor.coverImage) setCoverPreview(vendor.coverImage);
        else setCoverPreview('');

        // Load extended info
        const extended = await getVendorExtendedInfo(vendor.$id);
        if (extended) {
            setExtendedInfo(extended);
            setHasDelivery(extended.hasDelivery);
            setDeliveryFee(extended.deliveryFee || '');
            setMinDeliveryAmount(extended.minDeliveryAmount || '');
            setSchedule(parseSchedule(extended.schedule));
        } else {
            setExtendedInfo(null);
            setHasDelivery(false);
            setDeliveryFee('');
            setMinDeliveryAmount('');
            setSchedule(getDefaultSchedule());
        }

        // Load vendor's advertisements
        const ads = await getVendorAdvertisements(vendor.$id);
        setVendorAds(ads);
    }

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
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
                reader.onloadend = () => {
                    setLogoPreview(reader.result as string);
                };
                reader.readAsDataURL(file);
            } else {
                setCoverFile(file);
                const reader = new FileReader();
                reader.onloadend = () => {
                    setCoverPreview(reader.result as string);
                };
                reader.readAsDataURL(file);
            }
        }
    };

    const removeImage = (type: 'logo' | 'cover') => {
        if (type === 'logo') {
            setLogoFile(null);
            setLogoPreview(selectedVendor?.logo || '');
        } else {
            setCoverFile(null);
            setCoverPreview(selectedVendor?.coverImage || '');
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!selectedVendor) return;

        setSaving(true);

        try {
            // Upload new images if selected
            let logoUrl = selectedVendor.logo;
            let coverUrl = selectedVendor.coverImage;

            if (logoFile) {
                const logoId = await uploadImage(logoFile);
                logoUrl = getImageUrl(logoId);
            }

            if (coverFile) {
                const coverId = await uploadImage(coverFile);
                coverUrl = getImageUrl(coverId);
            }

            // Update vendor
            await updateVendor(selectedVendor.$id, {
                ...formData,
                logo: logoUrl,
                coverImage: coverUrl,
            });

            // Update extended info
            await upsertVendorExtendedInfo(selectedVendor.$id, {
                hasDelivery,
                deliveryFee: deliveryFee === '' ? undefined : Number(deliveryFee),
                minDeliveryAmount: minDeliveryAmount === '' ? undefined : Number(minDeliveryAmount),
                schedule: JSON.stringify(schedule),
            });

            alert('✅ Negocio actualizado exitosamente');

            // Reload vendors list
            const updatedVendors = await getVendorsByUserId(user!.$id);
            setVendors(updatedVendors);

            // Update selected vendor with new data
            const updated = updatedVendors.find(v => v.$id === selectedVendor.$id);
            if (updated) {
                setSelectedVendor(updated);
            }
        } catch (error: any) {
            console.error('Error updating vendor:', error);
            alert(`❌ Error: ${error.message}`);
        } finally {
            setSaving(false);
        }
    };

    if (authLoading || loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <Loader2 className="animate-spin text-emerald-600 mx-auto mb-4" size={48} />
                    <p className="text-gray-600">Cargando...</p>
                </div>
            </div>
        );
    }

    // No vendors - show CTA
    if (vendors.length === 0) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
                <div className="text-center bg-white dark:bg-gray-800 p-8 rounded-lg shadow-lg max-w-md">
                    <Store className="text-gray-400 mx-auto mb-4" size={64} />
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                        No tienes negocios registrados
                    </h2>
                    <p className="text-gray-600 dark:text-gray-400 mb-6">
                        Crea una solicitud para registrar tu primer negocio en el catálogo
                    </p>
                    <Link
                        href="/solicitar-tienda"
                        className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-semibold"
                    >
                        <Plus size={20} />
                        Solicitar Negocio
                    </Link>
                </div>
            </div>
        );
    }

    // Multiple vendors - show selector
    if (showSelector) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12 px-4">
                <div className="max-w-4xl mx-auto">
                    <div className="mb-8">
                        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                            Mis Negocios
                        </h1>
                        <p className="text-gray-600 dark:text-gray-400">
                            Selecciona el negocio que deseas administrar
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                        {vendors.map((vendor) => (
                            <button
                                key={vendor.$id}
                                onClick={() => selectVendor(vendor)}
                                className="bg-white dark:bg-gray-800 rounded-xl shadow-lg hover:shadow-xl transition-all overflow-hidden text-left group"
                            >
                                {/* Cover */}
                                <div className="h-32 bg-gradient-to-br from-emerald-400 to-teal-500 relative">
                                    {vendor.coverImage ? (
                                        <img
                                            src={vendor.coverImage}
                                            alt={vendor.name}
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center">
                                            <span className="text-white text-4xl opacity-50">
                                                {vendor.name.charAt(0)}
                                            </span>
                                        </div>
                                    )}
                                    {/* Status Badge */}
                                    <div className={`absolute top-2 right-2 px-2 py-1 rounded-full text-xs font-semibold ${vendor.status === 'approved'
                                        ? 'bg-green-500 text-white'
                                        : vendor.status === 'pending'
                                            ? 'bg-yellow-500 text-white'
                                            : 'bg-red-500 text-white'
                                        }`}>
                                        {vendor.status === 'approved' ? '✓ Activo' :
                                            vendor.status === 'pending' ? '⏳ Pendiente' : '✗ Rechazado'}
                                    </div>
                                </div>

                                <div className="p-4">
                                    {/* Logo */}
                                    {vendor.logo && (
                                        <div className="w-12 h-12 rounded-full border-4 border-white dark:border-gray-700 shadow-lg -mt-10 mb-2 overflow-hidden bg-white">
                                            <img
                                                src={vendor.logo}
                                                alt={vendor.name}
                                                className="w-full h-full object-cover"
                                            />
                                        </div>
                                    )}
                                    <h3 className="font-bold text-gray-900 dark:text-white group-hover:text-emerald-600 transition-colors">
                                        {vendor.name}
                                    </h3>
                                    <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2 mt-1">
                                        {vendor.description}
                                    </p>
                                </div>
                            </button>
                        ))}

                        {/* Add New Business Card */}
                        <Link
                            href="/solicitar-tienda"
                            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg hover:shadow-xl transition-all overflow-hidden border-2 border-dashed border-gray-300 dark:border-gray-600 hover:border-emerald-500 flex flex-col items-center justify-center min-h-[200px] group"
                        >
                            <Plus className="text-gray-400 group-hover:text-emerald-500 mb-2" size={40} />
                            <span className="text-gray-600 dark:text-gray-400 group-hover:text-emerald-600 font-medium">
                                Agregar Nuevo Negocio
                            </span>
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    // Single vendor selected - show edit form
    return (
        <>
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12 px-4">
                <div className="max-w-4xl mx-auto">
                    <div className="mb-8">
                        {/* Back button if multiple vendors */}
                        {vendors.length > 1 && (
                            <button
                                onClick={() => setShowSelector(true)}
                                className="inline-flex items-center text-emerald-600 hover:text-emerald-700 mb-4"
                            >
                                <ArrowLeft size={20} className="mr-2" />
                                Volver a Mis Negocios
                            </button>
                        )}

                        <div className="flex items-center justify-between">
                            <div>
                                <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                                    {vendors.length > 1 ? selectedVendor?.name : 'Mi Negocio'}
                                </h1>
                                <p className="text-gray-600 dark:text-gray-400">
                                    Gestiona la información de tu negocio
                                </p>
                            </div>

                            {vendors.length > 1 && (
                                <div className="text-sm text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 px-3 py-1 rounded-full">
                                    {vendors.length} negocios
                                </div>
                            )}
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8 space-y-6">
                        {/* Business Name (Read-only) */}
                        <div>
                            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                                Nombre del Negocio
                            </label>
                            <input
                                type="text"
                                value={selectedVendor?.name || ''}
                                disabled
                                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 cursor-not-allowed"
                            />
                            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                                Solo un administrador puede cambiar el nombre
                            </p>
                        </div>

                        {/* Description */}
                        <div>
                            <label htmlFor="description" className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                                Descripción
                            </label>
                            <textarea
                                id="description"
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                rows={5}
                                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-gray-900 dark:text-white bg-white dark:bg-gray-700"
                                placeholder="Describe tu negocio..."
                            />
                        </div>

                        {/* Logo Upload */}
                        <div>
                            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                                Logo del Negocio
                            </label>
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
                                        className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg cursor-pointer hover:border-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition-colors"
                                    >
                                        <Upload className="text-gray-400 mb-2" size={32} />
                                        <span className="text-sm text-gray-600 dark:text-gray-400 font-medium">
                                            Click para subir logo
                                        </span>
                                    </label>
                                </div>
                            ) : (
                                <div className="relative w-40 h-40 mx-auto">
                                    <img
                                        src={logoPreview}
                                        alt="Logo preview"
                                        className="w-full h-full object-cover rounded-lg border-2 border-gray-200 dark:border-gray-600"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => removeImage('logo')}
                                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
                                    >
                                        <X size={16} />
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* Cover Image Upload */}
                        <div>
                            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                                Foto de Portada
                            </label>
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
                                        className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg cursor-pointer hover:border-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition-colors"
                                    >
                                        <ImageIcon className="text-gray-400 mb-2" size={32} />
                                        <span className="text-sm text-gray-600 dark:text-gray-400 font-medium">
                                            Click para subir portada
                                        </span>
                                    </label>
                                </div>
                            ) : (
                                <div className="relative w-full h-48">
                                    <img
                                        src={coverPreview}
                                        alt="Cover preview"
                                        className="w-full h-full object-cover rounded-lg border-2 border-gray-200 dark:border-gray-600"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => removeImage('cover')}
                                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
                                    >
                                        <X size={16} />
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* Contact Type */}
                        <div>
                            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-3">
                                Tipo de Contacto
                            </label>
                            <div className="space-y-3">
                                <label className="flex items-center p-4 border-2 border-gray-200 dark:border-gray-600 rounded-lg cursor-pointer hover:border-emerald-500 transition-colors">
                                    <input
                                        type="radio"
                                        name="contactType"
                                        value="whatsapp"
                                        checked={formData.contactType === 'whatsapp'}
                                        onChange={handleChange}
                                        className="text-emerald-600 focus:ring-emerald-500"
                                    />
                                    <span className="ml-3 text-gray-900 dark:text-white font-medium">WhatsApp</span>
                                </label>
                                <label className="flex items-center p-4 border-2 border-gray-200 dark:border-gray-600 rounded-lg cursor-pointer hover:border-emerald-500 transition-colors">
                                    <input
                                        type="radio"
                                        name="contactType"
                                        value="digital_catalog"
                                        checked={formData.contactType === 'digital_catalog'}
                                        onChange={handleChange}
                                        className="text-emerald-600 focus:ring-emerald-500"
                                    />
                                    <span className="ml-3 text-gray-900 dark:text-white font-medium">Catálogo Digital</span>
                                </label>
                            </div>
                        </div>

                        {/* WhatsApp Number */}
                        {formData.contactType === 'whatsapp' && (
                            <div>
                                <label htmlFor="whatsappNumber" className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                                    Número de WhatsApp
                                </label>
                                <input
                                    type="tel"
                                    id="whatsappNumber"
                                    name="whatsappNumber"
                                    value={formData.whatsappNumber}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-gray-900 dark:text-white bg-white dark:bg-gray-700"
                                    placeholder="3001234567"
                                />
                            </div>
                        )}

                        {/* Catalog URL */}
                        {formData.contactType === 'digital_catalog' && (
                            <div>
                                <label htmlFor="catalogUrl" className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                                    URL del Catálogo
                                </label>
                                <input
                                    type="url"
                                    id="catalogUrl"
                                    name="catalogUrl"
                                    value={formData.catalogUrl}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-gray-900 dark:text-white bg-white dark:bg-gray-700"
                                    placeholder="https://..."
                                />
                            </div>
                        )}

                        {/* Address */}
                        <div>
                            <label htmlFor="address" className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                                Dirección
                            </label>
                            <input
                                type="text"
                                id="address"
                                name="address"
                                value={formData.address}
                                onChange={handleChange}
                                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-gray-900 dark:text-white bg-white dark:bg-gray-700"
                                placeholder="Ej: Calle 123 #45-67"
                            />
                            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                                Deja este campo vacío si tu negocio es solo a domicilio (Cocina Oculta) 🚚
                            </p>
                        </div>

                        {/* Divider */}
                        <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
                            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                                <Truck className="text-emerald-600" size={24} />
                                Información de Servicio
                            </h2>
                        </div>

                        {/* Delivery Toggle */}
                        <div>
                            <label className="flex items-center gap-3 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={hasDelivery}
                                    onChange={(e) => setHasDelivery(e.target.checked)}
                                    className="w-5 h-5 text-emerald-600 border-gray-300 rounded focus:ring-emerald-500"
                                />
                                <span className="font-semibold text-gray-900 dark:text-white">¿Ofrece servicio a domicilio?</span>
                            </label>
                        </div>

                        {/* Delivery Details */}
                        {hasDelivery && (
                            <div className="grid md:grid-cols-2 gap-4 pl-8 border-l-4 border-emerald-200 dark:border-emerald-800">
                                <div>
                                    <label htmlFor="deliveryFee" className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                                        Costo de Domicilio (COP)
                                    </label>
                                    <input
                                        type="number"
                                        id="deliveryFee"
                                        value={deliveryFee}
                                        onChange={(e) => setDeliveryFee(e.target.value === '' ? '' : Number(e.target.value))}
                                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-gray-900 dark:text-white bg-white dark:bg-gray-700"
                                        placeholder="5000"
                                        min="0"
                                    />
                                </div>
                                <div>
                                    <label htmlFor="minDeliveryAmount" className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                                        Pedido Mínimo (COP)
                                    </label>
                                    <input
                                        type="number"
                                        id="minDeliveryAmount"
                                        value={minDeliveryAmount}
                                        onChange={(e) => setMinDeliveryAmount(e.target.value === '' ? '' : Number(e.target.value))}
                                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-gray-900 dark:text-white bg-white dark:bg-gray-700"
                                        placeholder="20000"
                                        min="0"
                                    />
                                </div>
                            </div>
                        )}

                        {/* Schedule Editor */}
                        <div className="bg-gray-50 dark:bg-gray-700 p-6 rounded-lg">
                            <VendorScheduleEditor
                                schedule={schedule}
                                onChange={setSchedule}
                            />
                        </div>

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={saving}
                            className="w-full px-6 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-semibold shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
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
                    </form>

                    {/* Promote Business Section */}
                    <div className="mt-8 bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 rounded-xl p-6 border border-amber-200 dark:border-amber-800">
                        <div className="flex items-center gap-3 mb-4">
                            <Megaphone className="text-amber-600" size={28} />
                            <div>
                                <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                                    📣 Promocionar Mi Negocio
                                </h3>
                                <p className="text-gray-600 dark:text-gray-400 text-sm">
                                    Aparece en el carrusel de la página principal y aumenta tu visibilidad
                                </p>
                            </div>
                        </div>

                        {/* Vendor's Ads History */}
                        {vendorAds.length > 0 && (
                            <div className="mb-4 space-y-2">
                                <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">Tus anuncios:</p>
                                {vendorAds.slice(0, 3).map((ad) => (
                                    <div key={ad.$id} className="flex items-center justify-between bg-white dark:bg-gray-800 p-3 rounded-lg border border-gray-200 dark:border-gray-700">
                                        <div className="flex items-center gap-3">
                                            {ad.image && (
                                                <img src={ad.image} alt={ad.title} className="w-12 h-12 rounded object-cover" />
                                            )}
                                            <div>
                                                <p className="font-medium text-gray-900 dark:text-white text-sm">{ad.title}</p>
                                                <p className="text-xs text-gray-500">{ad.planDays} días</p>
                                            </div>
                                        </div>
                                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${ad.status === 'approved' ? 'bg-green-100 text-green-700' :
                                            ad.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                                                ad.status === 'rejected' ? 'bg-red-100 text-red-700' :
                                                    'bg-gray-100 text-gray-700'
                                            }`}>
                                            {ad.status === 'approved' ? '✓ Activo' :
                                                ad.status === 'pending' ? '⏳ Pendiente' :
                                                    ad.status === 'rejected' ? '✗ Rechazado' : 'Expirado'}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}

                        <button
                            onClick={() => setShowAdModal(true)}
                            className="inline-flex items-center gap-2 px-5 py-3 bg-amber-500 text-white rounded-lg hover:bg-amber-600 transition-colors font-semibold shadow-md"
                        >
                            <Megaphone size={20} />
                            Crear Nueva Promoción
                        </button>
                    </div>

                    {/* Add Another Business Section */}
                    <div className="mt-8 bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20 rounded-xl p-6 border border-emerald-200 dark:border-emerald-800">
                        <div className="flex items-center justify-between flex-wrap gap-4">
                            <div>
                                <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                                    ¿Tienes otro negocio?
                                </h3>
                                <p className="text-gray-600 dark:text-gray-400 text-sm">
                                    Puedes registrar múltiples negocios con una sola cuenta
                                </p>
                            </div>
                            <Link
                                href="/solicitar-tienda"
                                className="inline-flex items-center gap-2 px-5 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-semibold shadow-md"
                            >
                                <Plus size={20} />
                                Registrar Otro Negocio
                            </Link>
                        </div>
                    </div>
                </div>
            </div>

            {/* Advertisement Modal */}
            {
                showAdModal && selectedVendor && (
                    <AdvertisementRequestModal
                        vendorId={selectedVendor.$id}
                        vendorName={selectedVendor.name}
                        onClose={() => setShowAdModal(false)}
                        onSuccess={async () => {
                            // Reload ads
                            if (selectedVendor) {
                                const ads = await getVendorAdvertisements(selectedVendor.$id);
                                setVendorAds(ads);
                            }
                        }}
                    />
                )}
        </>
    );
}
