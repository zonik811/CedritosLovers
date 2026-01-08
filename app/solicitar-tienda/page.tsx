'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { getCategories, getSubcategoriesByCategory, createVendorRequest, uploadImage, getImageUrl } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import type { Category, Subcategory } from '@/lib/types';
import { ArrowLeft, Store, Loader2, CheckCircle, LogIn, Upload, X, Image as ImageIcon } from 'lucide-react';

export default function SolicitarTiendaPage() {
    const router = useRouter();
    const { user, loading: authLoading } = useAuth();
    const [categories, setCategories] = useState<Category[]>([]);
    const [subcategories, setSubcategories] = useState<Subcategory[]>([]);
    const [loading, setLoading] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    const [formData, setFormData] = useState({
        businessName: '',
        categoryId: '',
        subcategoryId: '',
        description: '',
        contactType: 'whatsapp' as 'whatsapp' | 'digital_catalog',
        whatsappNumber: '',
        catalogUrl: '',
        email: '',
    });

    const [logoFile, setLogoFile] = useState<File | null>(null);
    const [coverFile, setCoverFile] = useState<File | null>(null);
    const [logoPreview, setLogoPreview] = useState<string>('');
    const [coverPreview, setCoverPreview] = useState<string>('');

    const [errors, setErrors] = useState<Record<string, string>>({});

    useEffect(() => {
        async function loadCategories() {
            const cats = await getCategories();
            setCategories(cats);
        }
        loadCategories();
    }, []);

    useEffect(() => {
        async function loadSubcategories() {
            if (formData.categoryId) {
                const subs = await getSubcategoriesByCategory(formData.categoryId);
                setSubcategories(subs);
            } else {
                setSubcategories([]);
            }
        }
        loadSubcategories();
    }, [formData.categoryId]);

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
    ) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        // Clear error for this field
        if (errors[name]) {
            setErrors((prev) => ({ ...prev, [name]: '' }));
        }
    };

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'logo' | 'cover') => {
        const file = e.target.files?.[0];
        if (file) {
            // Validate file type
            if (!file.type.startsWith('image/')) {
                alert('Por favor selecciona un archivo de imagen válido');
                return;
            }
            // Validate file size (max 5MB)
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
            setLogoPreview('');
        } else {
            setCoverFile(null);
            setCoverPreview('');
        }
    };

    const validate = () => {
        const newErrors: Record<string, string> = {};

        if (!formData.businessName.trim()) {
            newErrors.businessName = 'El nombre del negocio es requerido';
        }

        if (!formData.categoryId) {
            newErrors.categoryId = 'Selecciona una categoría';
        }

        if (!formData.subcategoryId) {
            newErrors.subcategoryId = 'Selecciona una subcategoría';
        }

        if (!formData.description.trim()) {
            newErrors.description = 'La descripción es requerida';
        } else if (formData.description.trim().length < 50) {
            newErrors.description = 'La descripción debe tener al menos 50 caracteres';
        }

        if (!formData.email.trim()) {
            newErrors.email = 'El email es requerido';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            newErrors.email = 'Email inválido';
        }

        if (formData.contactType === 'whatsapp' && !formData.whatsappNumber.trim()) {
            newErrors.whatsappNumber = 'El número de WhatsApp es requerido';
        }

        if (formData.contactType === 'digital_catalog' && !formData.catalogUrl?.trim()) {
            newErrors.catalogUrl = 'El enlace del catálogo es requerido';
        } else if (formData.contactType === 'digital_catalog' && formData.catalogUrl && !/^https?:\/\/.+/.test(formData.catalogUrl)) {
            newErrors.catalogUrl = 'Ingresa una URL válida (ej: https://...)';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validate()) {
            return;
        }

        setLoading(true);

        try {
            if (!user) {
                alert('Debes iniciar sesión para continuar');
                return;
            }

            // Upload images first
            let logoUrl = '';
            let coverUrl = '';

            if (logoFile) {
                const logoId = await uploadImage(logoFile);
                logoUrl = getImageUrl(logoId);
            }

            if (coverFile) {
                const coverId = await uploadImage(coverFile);
                coverUrl = getImageUrl(coverId);
            }

            await createVendorRequest({
                userId: user.$id,
                businessName: formData.businessName,
                categoryId: formData.categoryId,
                subcategoryId: formData.subcategoryId,
                description: formData.description,
                contactType: formData.contactType,
                whatsappNumber: formData.whatsappNumber || undefined,
                catalogUrl: formData.catalogUrl || undefined,
                email: formData.email,
                logo: logoUrl || undefined,
                coverImage: coverUrl || undefined,
            });

            setSubmitted(true);
        } catch (error) {
            console.error('Error submitting request:', error);
            alert('Hubo un error al enviar tu solicitud. Por favor intenta de nuevo.');
        } finally {
            setLoading(false);
        }
    };

    // Show loading while checking authentication
    if (authLoading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <Loader2 className="animate-spin text-emerald-600" size={48} />
            </div>
        );
    }

    // Redirect to login if not authenticated
    if (!user) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
                <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
                    <LogIn className="mx-auto mb-6 text-emerald-600" size={64} />
                    <h1 className="text-3xl font-bold text-gray-900 mb-4">
                        Inicia Sesión
                    </h1>
                    <p className="text-gray-600 mb-6 text-lg">
                        Para solicitar tu tienda necesitas tener una cuenta.
                    </p>
                    <div className="flex flex-col gap-3">
                        <Link
                            href="/login"
                            className="block w-full px-6 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium"
                        >
                            Iniciar Sesión
                        </Link>
                        <Link
                            href="/register"
                            className="block w-full px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium"
                        >
                            Crear Cuenta
                        </Link>
                        <Link
                            href="/catalogo"
                            className="block w-full px-6 py-3 text-gray-600 hover:text-gray-900 transition-colors font-medium"
                        >
                            Volver al Catálogo
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    if (submitted) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
                <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
                    <CheckCircle className="mx-auto mb-6 text-green-500" size={64} />
                    <h1 className="text-3xl font-bold text-gray-900 mb-4">
                        ¡Solicitud Enviada!
                    </h1>
                    <p className="text-gray-600 mb-6 text-lg">
                        Tu solicitud ha sido enviada correctamente. Revisaremos tu información
                        y nos pondremos en contacto contigo pronto.
                    </p>
                    <div className="flex flex-col gap-3">
                        <Link
                            href="/catalogo"
                            className="block w-full px-6 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium"
                        >
                            Ver Catálogo
                        </Link>
                        <button
                            onClick={() => {
                                setSubmitted(false);
                                setFormData({
                                    businessName: '',
                                    categoryId: '',
                                    subcategoryId: '',
                                    description: '',
                                    contactType: 'whatsapp',
                                    whatsappNumber: '',
                                    catalogUrl: '',
                                    email: '',
                                });
                            }}
                            className="block w-full px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium"
                        >
                            Enviar Otra Solicitud
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <Link
                        href="/catalogo"
                        className="inline-flex items-center text-emerald-600 hover:text-emerald-700 mb-4 font-medium"
                    >
                        <ArrowLeft size={20} className="mr-2" />
                        Volver al catálogo
                    </Link>

                    <div className="bg-gradient-to-r from-emerald-600 to-teal-600 rounded-2xl p-8 text-white">
                        <Store className="mb-4" size={48} />
                        <h1 className="text-4xl font-bold mb-3">Solicita tu Tienda</h1>
                        <p className="text-xl text-emerald-100">
                            ¿Eres emprendedor de Novaterra? Únete a nuestro catálogo y llega a
                            más clientes.
                        </p>
                    </div>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-lg p-8">
                    <div className="space-y-6">
                        {/* Business Name */}
                        <div>
                            <label
                                htmlFor="businessName"
                                className="block text-sm font-semibold text-gray-900 mb-2"
                            >
                                Nombre del Negocio *
                            </label>
                            <input
                                type="text"
                                id="businessName"
                                name="businessName"
                                value={formData.businessName}
                                onChange={handleChange}
                                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-black font-medium placeholder:text-gray-500 ${errors.businessName ? 'border-red-500' : 'border-gray-300'
                                    }`}
                                placeholder="Ej: La Pizza de Tony"
                            />
                            {errors.businessName && (
                                <p className="mt-1 text-sm text-red-600">{errors.businessName}</p>
                            )}
                        </div>

                        {/* Category */}
                        <div>
                            <label
                                htmlFor="categoryId"
                                className="block text-sm font-semibold text-gray-900 mb-2"
                            >
                                Categoría *
                            </label>
                            <select
                                id="categoryId"
                                name="categoryId"
                                value={formData.categoryId}
                                onChange={handleChange}
                                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-black font-medium ${errors.categoryId ? 'border-red-500' : 'border-gray-300'
                                    }`}
                            >
                                <option value="">Selecciona una categoría</option>
                                {categories.map((cat) => (
                                    <option key={cat.$id} value={cat.$id}>
                                        {cat.icon} {cat.name}
                                    </option>
                                ))}
                            </select>
                            {errors.categoryId && (
                                <p className="mt-1 text-sm text-red-600">{errors.categoryId}</p>
                            )}
                        </div>

                        {/* Subcategory */}
                        <div>
                            <label
                                htmlFor="subcategoryId"
                                className="block text-sm font-semibold text-gray-900 mb-2"
                            >
                                Subcategoría *
                            </label>
                            <select
                                id="subcategoryId"
                                name="subcategoryId"
                                value={formData.subcategoryId}
                                onChange={handleChange}
                                disabled={!formData.categoryId}
                                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-black font-medium disabled:bg-gray-100 disabled:cursor-not-allowed ${errors.subcategoryId ? 'border-red-500' : 'border-gray-300'
                                    }`}
                            >
                                <option value="">Selecciona una subcategoría</option>
                                {subcategories.map((sub) => (
                                    <option key={sub.$id} value={sub.$id}>
                                        {sub.icon} {sub.name}
                                    </option>
                                ))}
                            </select>
                            {errors.subcategoryId && (
                                <p className="mt-1 text-sm text-red-600">{errors.subcategoryId}</p>
                            )}
                        </div>

                        {/* Description */}
                        <div>
                            <label
                                htmlFor="description"
                                className="block text-sm font-semibold text-gray-900 mb-2"
                            >
                                Descripción del Negocio * (mínimo 50 caracteres)
                            </label>
                            <textarea
                                id="description"
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                rows={5}
                                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-black font-medium placeholder:text-gray-500 ${errors.description ? 'border-red-500' : 'border-gray-300'
                                    }`}
                                placeholder="Describe tu negocio, productos o servicios que ofreces..."
                            />
                            <div className="flex justify-between items-center mt-1">
                                {errors.description ? (
                                    <p className="text-sm text-red-600">{errors.description}</p>
                                ) : (
                                    <p className="text-sm text-gray-500">
                                        {formData.description.length}/50 caracteres mínimos
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Logo Image Upload */}
                        <div>
                            <label className="block text-sm font-semibold text-gray-900 mb-2">
                                Logo del Negocio (Opcional)
                            </label>
                            <p className="text-sm text-gray-500 mb-3">
                                Imagen cuadrada recomendada. Máximo 5MB.
                            </p>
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
                                        <span className="text-xs text-gray-500 mt-1">
                                            JPG, PNG o WEBP (max. 5MB)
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
                                Foto de Portada (Opcional)
                            </label>
                            <p className="text-sm text-gray-500 mb-3">
                                Imagen horizontal recomendada (16:9). Máximo 5MB.
                            </p>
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
                                        <span className="text-xs text-gray-500 mt-1">
                                            JPG, PNG o WEBP (max. 5MB)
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
                                Tipo de Contacto *
                            </label>
                            <div className="space-y-3">
                                <label className="flex items-center p-4 border-2 border-gray-200 rounded-lg cursor-pointer hover:border-emerald-500 transition-colors">
                                    <input
                                        type="radio"
                                        name="contactType"
                                        value="whatsapp"
                                        checked={formData.contactType === 'whatsapp'}
                                        onChange={handleChange}
                                        className="w-4 h-4 text-emerald-600 focus:ring-emerald-500"
                                    />
                                    <span className="ml-3">
                                        <span className="block font-medium text-gray-900">
                                            WhatsApp
                                        </span>
                                        <span className="block text-sm text-gray-500">
                                            Los clientes te contactarán por WhatsApp
                                        </span>
                                    </span>
                                </label>

                                <label className="flex items-center p-4 border-2 border-gray-200 rounded-lg cursor-pointer hover:border-emerald-500 transition-colors">
                                    <input
                                        type="radio"
                                        name="contactType"
                                        value="digital_catalog"
                                        checked={formData.contactType === 'digital_catalog'}
                                        onChange={handleChange}
                                        className="w-4 h-4 text-emerald-600 focus:ring-emerald-500"
                                    />
                                    <span className="ml-3">
                                        <span className="block font-medium text-gray-900">
                                            Catálogo Digital
                                        </span>
                                        <span className="block text-sm text-gray-500">
                                            Tengo un catálogo externo (Google Drive, Instagram, etc.)
                                        </span>
                                    </span>
                                </label>
                            </div>
                        </div>

                        {/* WhatsApp Number */}
                        {formData.contactType === 'whatsapp' && (
                            <div>
                                <label
                                    htmlFor="whatsappNumber"
                                    className="block text-sm font-semibold text-gray-900 mb-2"
                                >
                                    Número de WhatsApp *
                                </label>
                                <input
                                    type="tel"
                                    id="whatsappNumber"
                                    name="whatsappNumber"
                                    value={formData.whatsappNumber}
                                    onChange={handleChange}
                                    className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-black font-medium placeholder:text-gray-500 ${errors.whatsappNumber
                                        ? 'border-red-500'
                                        : 'border-gray-300'
                                        }`}
                                    placeholder="+593 99 123 4567"
                                />
                                {errors.whatsappNumber && (
                                    <p className="mt-1 text-sm text-red-600">
                                        {errors.whatsappNumber}
                                    </p>
                                )}
                            </div>
                        )}

                        {/* Catalog URL */}
                        {formData.contactType === 'digital_catalog' && (
                            <div>
                                <label
                                    htmlFor="catalogUrl"
                                    className="block text-sm font-semibold text-gray-900 mb-2"
                                >
                                    Enlace del Catálogo *
                                </label>
                                <input
                                    type="url"
                                    id="catalogUrl"
                                    name="catalogUrl"
                                    value={formData.catalogUrl}
                                    onChange={handleChange}
                                    className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-black font-medium placeholder:text-gray-500 ${errors.catalogUrl
                                        ? 'border-red-500'
                                        : 'border-gray-300'
                                        }`}
                                    placeholder="https://instagram.com/mi-tienda o https://drive.google.com/..."
                                />
                                {errors.catalogUrl && (
                                    <p className="mt-1 text-sm text-red-600">
                                        {errors.catalogUrl}
                                    </p>
                                )}
                            </div>
                        )}

                        {/* Email */}
                        <div>
                            <label
                                htmlFor="email"
                                className="block text-sm font-semibold text-gray-900 mb-2"
                            >
                                Email de Contacto *
                            </label>
                            <input
                                type="email"
                                id="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-black font-medium placeholder:text-gray-500 ${errors.email ? 'border-red-500' : 'border-gray-300'
                                    }`}
                                placeholder="tu@email.com"
                            />
                            {errors.email && (
                                <p className="mt-1 text-sm text-red-600">{errors.email}</p>
                            )}
                            <p className="mt-1 text-sm text-gray-500">
                                Te contactaremos a este email para confirmar tu solicitud
                            </p>
                        </div>
                    </div>

                    {/* Submit Button */}
                    <div className="mt-8 pt-6 border-t border-gray-200">
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full px-6 py-4 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-colors font-semibold text-lg shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
                        >
                            {loading ? (
                                <>
                                    <Loader2 className="animate-spin" size={24} />
                                    Enviando...
                                </>
                            ) : (
                                'Enviar Solicitud'
                            )}
                        </button>
                        <p className="text-center text-sm text-gray-500 mt-3">
                            * Campos obligatorios
                        </p>
                    </div>
                </form>
            </div>
        </div>
    );
}
