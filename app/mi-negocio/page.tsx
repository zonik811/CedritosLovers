'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { databases, DATABASE_ID, COLLECTION_IDS } from '@/lib/appwrite';
import { getVendorByUserId, updateVendor, uploadImage, getImageUrl } from '@/lib/api';
import type { Vendor } from '@/lib/types';
import { Loader2, Store, Save, Upload, X, Image as ImageIcon } from 'lucide-react';
import Link from 'next/link';

export default function MiNegocioPage() {
    const router = useRouter();
    const { user, loading: authLoading } = useAuth();
    const [vendor, setVendor] = useState<Vendor | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [userRole, setUserRole] = useState<string | null>(null);

    const [formData, setFormData] = useState({
        description: '',
        contactType: 'whatsapp' as 'whatsapp' | 'digital_catalog',
        whatsappNumber: '',
        catalogUrl: '',
        address: '',
        hours: '',
    });

    const [logoFile, setLogoFile] = useState<File | null>(null);
    const [coverFile, setCoverFile] = useState<File | null>(null);
    const [logoPreview, setLogoPreview] = useState<string>('');
    const [coverPreview, setCoverPreview] = useState<string>('');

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

                    // Load vendor data
                    const vendorData = await getVendorByUserId(user.$id);

                    if (!vendorData) {
                        setLoading(false);
                        return;
                    }

                    setVendor(vendorData);
                    setFormData({
                        description: vendorData.description,
                        contactType: vendorData.contactType,
                        whatsappNumber: vendorData.whatsappNumber || '',
                        catalogUrl: vendorData.catalogUrl || '',
                        address: vendorData.address || '',
                        hours: vendorData.hours || '',
                    });

                    if (vendorData.logo) setLogoPreview(vendorData.logo);
                    if (vendorData.coverImage) setCoverPreview(vendorData.coverImage);

                } catch (error) {
                    console.error('Error loading vendor data:', error);
                } finally {
                    setLoading(false);
                }
            }
        }

        loadVendorData();
    }, [user, router]);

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
            setLogoPreview(vendor?.logo || '');
        } else {
            setCoverFile(null);
            setCoverPreview(vendor?.coverImage || '');
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!vendor) return;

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

            // Update vendor
            await updateVendor(vendor.$id, {
                ...formData,
                logo: logoUrl,
                coverImage: coverUrl,
            });

            alert('✅ Negocio actualizado exitosamente');

            // Reload data
            const updatedVendor = await getVendorByUserId(user!.$id);
            if (updatedVendor) {
                setVendor(updatedVendor);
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

    if (!vendor) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center bg-white p-8 rounded-lg shadow-lg max-w-md">
                    <Store className="text-gray-400 mx-auto mb-4" size={64} />
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">
                        No tienes un negocio registrado
                    </h2>
                    <p className="text-gray-600 mb-6">
                        Crea una solicitud para registrar tu negocio en el catálogo
                    </p>
                    <Link
                        href="/solicitar-tienda"
                        className="inline-block px-6 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-semibold"
                    >
                        Solicitar Negocio
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 py-12 px-4">
            <div className="max-w-4xl mx-auto">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">Mi Negocio</h1>
                    <p className="text-gray-600">Gestiona la información de tu negocio</p>
                </div>

                <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-lg p-8 space-y-6">
                    {/* Business Name (Read-only) */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-900 mb-2">
                            Nombre del Negocio
                        </label>
                        <input
                            type="text"
                            value={vendor.name}
                            disabled
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-100 text-gray-600 cursor-not-allowed"
                        />
                        <p className="mt-1 text-xs text-gray-500">
                            Solo un administrador puede cambiar el nombre
                        </p>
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
                            rows={5}
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-black"
                            placeholder="Describe tu negocio..."
                        />
                    </div>

                    {/* Logo Upload */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-900 mb-2">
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
                                    className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-emerald-500 hover:bg-emerald-50 transition-colors"
                                >
                                    <Upload className="text-gray-400 mb-2" size={32} />
                                    <span className="text-sm text-gray-600 font-medium">
                                        Click para subir logo
                                    </span>
                                </label>
                            </div>
                        ) : (
                            <div className="relative w-40 h-40 mx-auto">
                                <img
                                    src={logoPreview}
                                    alt="Logo preview"
                                    className="w-full h-full object-cover rounded-lg border-2 border-gray-200"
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
                        <label className="block text-sm font-semibold text-gray-900 mb-2">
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
                                    className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-emerald-500 hover:bg-emerald-50 transition-colors"
                                >
                                    <ImageIcon className="text-gray-400 mb-2" size={32} />
                                    <span className="text-sm text-gray-600 font-medium">
                                        Click para subir portada
                                    </span>
                                </label>
                            </div>
                        ) : (
                            <div className="relative w-full h-48">
                                <img
                                    src={coverPreview}
                                    alt="Cover preview"
                                    className="w-full h-full object-cover rounded-lg border-2 border-gray-200"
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
                        <label className="block text-sm font-semibold text-gray-900 mb-3">
                            Tipo de Contacto
                        </label>
                        <div className="space-y-3">
                            <label className="flex items-center p-4 border-2 border-gray-200 rounded-lg cursor-pointer hover:border-emerald-500 transition-colors">
                                <input
                                    type="radio"
                                    name="contactType"
                                    value="whatsapp"
                                    checked={formData.contactType === 'whatsapp'}
                                    onChange={handleChange}
                                    className="text-emerald-600 focus:ring-emerald-500"
                                />
                                <span className="ml-3 text-gray-900 font-medium">WhatsApp</span>
                            </label>
                            <label className="flex items-center p-4 border-2 border-gray-200 rounded-lg cursor-pointer hover:border-emerald-500 transition-colors">
                                <input
                                    type="radio"
                                    name="contactType"
                                    value="digital_catalog"
                                    checked={formData.contactType === 'digital_catalog'}
                                    onChange={handleChange}
                                    className="text-emerald-600 focus:ring-emerald-500"
                                />
                                <span className="ml-3 text-gray-900 font-medium">Catálogo Digital</span>
                            </label>
                        </div>
                    </div>

                    {/* WhatsApp Number */}
                    {formData.contactType === 'whatsapp' && (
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
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-black"
                                placeholder="3001234567"
                            />
                        </div>
                    )}

                    {/* Catalog URL */}
                    {formData.contactType === 'digital_catalog' && (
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
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-black"
                                placeholder="https://..."
                            />
                        </div>
                    )}

                    {/* Address */}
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
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-black"
                            placeholder="Ej: Calle 123 #45-67"
                        />
                    </div>

                    {/* Hours */}
                    <div>
                        <label htmlFor="hours" className="block text-sm font-semibold text-gray-900 mb-2">
                            Horario de Atención
                        </label>
                        <input
                            type="text"
                            id="hours"
                            name="hours"
                            value={formData.hours}
                            onChange={handleChange}
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-black"
                            placeholder="Ej: Lun-Vie 9:00-18:00"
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
            </div>
        </div>
    );
}
