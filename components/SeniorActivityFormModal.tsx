'use client';

import { useState, useEffect } from 'react';
import { X, Calendar, MapPin, User, Phone, Image as ImageIcon, Loader2 } from 'lucide-react';
import type { SeniorActivity } from '@/lib/types';
import { storage, BUCKET_ID } from '@/lib/appwrite';
import { ID } from 'appwrite';

interface SeniorActivityFormModalProps {
    activity?: SeniorActivity;
    onClose: () => void;
    onSave: (activityData: Omit<SeniorActivity, '$id' | '$createdAt' | '$updatedAt'>) => Promise<void>;
}

export default function SeniorActivityFormModal({ activity, onClose, onSave }: SeniorActivityFormModalProps) {
    const [formData, setFormData] = useState({
        title: activity?.title || '',
        description: activity?.description || '',
        activityDate: activity?.activityDate ? activity.activityDate.split('T')[0] + 'T' + activity.activityDate.split('T')[1].substring(0, 5) : '',
        location: activity?.location || '',
        responsibleName: activity?.responsibleName || '',
        contactInfo: activity?.contactInfo || '',
        image: activity?.image || '',
        isActive: activity?.isActive ?? true,
        createdBy: activity?.createdBy || ''
    });

    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string>(activity?.image || '');
    const [uploading, setUploading] = useState(false);
    const [saving, setSaving] = useState(false);

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Validate file type
        if (!file.type.startsWith('image/')) {
            alert('Por favor selecciona una imagen válida');
            return;
        }

        // Validate file size (5MB)
        if (file.size > 5 * 1024 * 1024) {
            alert('La imagen no debe superar 5MB');
            return;
        }

        setImageFile(file);
        const reader = new FileReader();
        reader.onloadend = () => {
            setImagePreview(reader.result as string);
        };
        reader.readAsDataURL(file);
    };

    const removeImage = () => {
        setImageFile(null);
        setImagePreview('');
        setFormData({ ...formData, image: '' });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);

        try {
            let imageUrl = formData.image;

            // Upload new image if selected
            if (imageFile) {
                setUploading(true);
                const uploadedFile = await storage.createFile(
                    BUCKET_ID,
                    ID.unique(),
                    imageFile
                );
                imageUrl = `https://cloud.appwrite.io/v1/storage/buckets/${BUCKET_ID}/files/${uploadedFile.$id}/view?project=${process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID}`;
                setUploading(false);
            }

            // Get user ID for createdBy (you'll need to pass this from parent or get from auth)
            const userId = formData.createdBy || 'admin'; // Default for now

            await onSave({
                title: formData.title,
                description: formData.description,
                activityDate: new Date(formData.activityDate).toISOString(),
                location: formData.location || undefined,
                responsibleName: formData.responsibleName || undefined,
                contactInfo: formData.contactInfo || undefined,
                image: imageUrl || undefined,
                isActive: formData.isActive,
                createdBy: userId
            });

            onClose();
        } catch (error: any) {
            console.error('Error saving activity:', error);
            alert(`Error: ${error.message}`);
        } finally {
            setSaving(false);
            setUploading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center">
                    <h2 className="text-2xl font-bold text-gray-900">
                        {activity ? 'Editar Actividad' : 'Nueva Actividad'}
                    </h2>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-600 transition-colors"
                    >
                        <X size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    {/* Title */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Título *
                        </label>
                        <input
                            type="text"
                            required
                            value={formData.title}
                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                            className="w-full px-4 py-2 border-2 border-gray-400 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-gray-900"
                            placeholder="Ej: Yoga para Adultos Mayores"
                        />
                    </div>

                    {/* Description */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Descripción *
                        </label>
                        <textarea
                            required
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            rows={4}
                            className="w-full px-4 py-2 border-2 border-gray-400 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-gray-900"
                            placeholder="Describe la actividad..."
                        />
                    </div>

                    {/* Date and Time */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            <Calendar className="inline mr-2" size={16} />
                            Fecha y Hora *
                        </label>
                        <input
                            type="datetime-local"
                            required
                            value={formData.activityDate}
                            onChange={(e) => setFormData({ ...formData, activityDate: e.target.value })}
                            className="w-full px-4 py-2 border-2 border-gray-400 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-gray-900"
                        />
                    </div>

                    {/* Location */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            <MapPin className="inline mr-2" size={16} />
                            Lugar
                        </label>
                        <input
                            type="text"
                            value={formData.location}
                            onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                            className="w-full px-4 py-2 border-2 border-gray-400 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-gray-900"
                            placeholder="Ej: Salón Comunal, Parque Principal"
                        />
                    </div>

                    {/* Responsible Name */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            <User className="inline mr-2" size={16} />
                            Responsable
                        </label>
                        <input
                            type="text"
                            value={formData.responsibleName}
                            onChange={(e) => setFormData({ ...formData, responsibleName: e.target.value })}
                            className="w-full px-4 py-2 border-2 border-gray-400 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-gray-900"
                            placeholder="Nombre del responsable"
                        />
                    </div>

                    {/* Contact Info */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            <Phone className="inline mr-2" size={16} />
                            Contacto
                        </label>
                        <input
                            type="text"
                            value={formData.contactInfo}
                            onChange={(e) => setFormData({ ...formData, contactInfo: e.target.value })}
                            className="w-full px-4 py-2 border-2 border-gray-400 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-gray-900"
                            placeholder="Teléfono o email"
                        />
                    </div>

                    {/* Image Upload */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            <ImageIcon className="inline mr-2" size={16} />
                            Imagen (Opcional)
                        </label>
                        {imagePreview ? (
                            <div className="relative">
                                <img
                                    src={imagePreview}
                                    alt="Preview"
                                    className="w-full h-48 object-cover rounded-lg"
                                />
                                <button
                                    type="button"
                                    onClick={removeImage}
                                    className="absolute top-2 right-2 bg-red-600 text-white p-2 rounded-full hover:bg-red-700 transition-colors"
                                >
                                    <X size={16} />
                                </button>
                            </div>
                        ) : (
                            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handleImageChange}
                                    className="hidden"
                                    id="activity-image"
                                />
                                <label
                                    htmlFor="activity-image"
                                    className="cursor-pointer text-emerald-600 hover:text-emerald-700 font-medium"
                                >
                                    Subir imagen
                                </label>
                                <p className="text-sm text-gray-500 mt-2">PNG, JPG hasta 5MB</p>
                            </div>
                        )}
                    </div>

                    {/* Active Status */}
                    <div className="flex items-center gap-3">
                        <input
                            type="checkbox"
                            id="isActive"
                            checked={formData.isActive}
                            onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                            className="w-5 h-5 text-emerald-600 rounded focus:ring-emerald-500"
                        />
                        <label htmlFor="isActive" className="text-sm font-medium text-gray-700">
                            Actividad activa (visible en la página pública)
                        </label>
                    </div>

                    {/* Buttons */}
                    <div className="flex gap-3 pt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            disabled={saving || uploading}
                            className="flex-1 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        >
                            {(saving || uploading) && <Loader2 className="animate-spin" size={16} />}
                            {uploading ? 'Subiendo...' : saving ? 'Guardando...' : activity ? 'Actualizar' : 'Crear'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
