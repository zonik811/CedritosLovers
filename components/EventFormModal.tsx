'use client';

import { useState } from 'react';
import { databases, DATABASE_ID, COLLECTION_IDS } from '@/lib/appwrite';
import { ID } from 'appwrite';
import { X, Loader2 } from 'lucide-react';
import type { Event } from '@/lib/types';

interface EventFormModalProps {
    onClose: () => void;
    onSuccess: () => void;
    editingEvent?: Event;
}

export default function EventFormModal({ onClose, onSuccess, editingEvent }: EventFormModalProps) {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [formData, setFormData] = useState({
        title: editingEvent?.title || '',
        description: editingEvent?.description || '',
        location: editingEvent?.location || '',
        eventDate: editingEvent?.eventDate
            ? new Date(editingEvent.eventDate).toISOString().slice(0, 16)
            : '',
        endDate: editingEvent?.endDate
            ? new Date(editingEvent.endDate).toISOString().slice(0, 16)
            : '',
        image: editingEvent?.image || '',
        category: editingEvent?.category || '',
        isActive: editingEvent?.isActive ?? true,
    });

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const eventData = {
                title: formData.title,
                description: formData.description,
                location: formData.location,
                eventDate: new Date(formData.eventDate).toISOString(),
                endDate: formData.endDate ? new Date(formData.endDate).toISOString() : undefined,
                image: formData.image || undefined,
                organizerId: 'admin', // TODO: usar el ID del admin actual
                category: formData.category || undefined,
                isActive: formData.isActive,
            };

            if (editingEvent) {
                await databases.updateDocument(
                    DATABASE_ID,
                    COLLECTION_IDS.EVENTS,
                    editingEvent.$id,
                    eventData
                );
            } else {
                await databases.createDocument(
                    DATABASE_ID,
                    COLLECTION_IDS.EVENTS,
                    ID.unique(),
                    eventData
                );
            }

            onSuccess();
            onClose();
        } catch (err: any) {
            setError(err.message || 'Error al guardar el evento');
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
                    <h2 className="text-2xl font-bold text-gray-900">
                        {editingEvent ? 'Editar Evento' : 'Nuevo Evento'}
                    </h2>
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

                    {/* Title */}
                    <div className="mb-6">
                        <label className="block text-sm font-semibold text-gray-900 mb-2">
                            Título del Evento *
                        </label>
                        <input
                            type="text"
                            value={formData.title}
                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                            required
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                            placeholder="Ej: Feria de Emprendedores"
                        />
                    </div>

                    {/* Description */}
                    <div className="mb-6">
                        <label className="block text-sm font-semibold text-gray-900 mb-2">
                            Descripción *
                        </label>
                        <textarea
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            required
                            rows={5}
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                            placeholder="Describe el evento, actividades, etc."
                        />
                    </div>

                    {/* Location */}
                    <div className="mb-6">
                        <label className="block text-sm font-semibold text-gray-900 mb-2">
                            Ubicación *
                        </label>
                        <input
                            type="text"
                            value={formData.location}
                            onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                            required
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                            placeholder="Ej: Plaza Principal, Salón Comunal"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4 mb-6">
                        {/* Event Date */}
                        <div>
                            <label className="block text-sm font-semibold text-gray-900 mb-2">
                                Fecha y Hora de Inicio *
                            </label>
                            <input
                                type="datetime-local"
                                value={formData.eventDate}
                                onChange={(e) => setFormData({ ...formData, eventDate: e.target.value })}
                                required
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                            />
                        </div>

                        {/* End Date */}
                        <div>
                            <label className="block text-sm font-semibold text-gray-900 mb-2">
                                Hora de Fin (Opcional)
                            </label>
                            <input
                                type="datetime-local"
                                value={formData.endDate}
                                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                            />
                        </div>
                    </div>

                    {/* Category */}
                    <div className="mb-6">
                        <label className="block text-sm font-semibold text-gray-900 mb-2">
                            Categoría (Opcional)
                        </label>
                        <input
                            type="text"
                            value={formData.category}
                            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                            placeholder="Ej: Cultural, Deportivo, Social"
                        />
                    </div>

                    {/* Image URL */}
                    <div className="mb-6">
                        <label className="block text-sm font-semibold text-gray-900 mb-2">
                            URL de Imagen (Opcional)
                        </label>
                        <input
                            type="url"
                            value={formData.image}
                            onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                            placeholder="https://..."
                        />
                    </div>

                    {/* Active */}
                    <div className="mb-6">
                        <label className="flex items-center gap-2">
                            <input
                                type="checkbox"
                                checked={formData.isActive}
                                onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                                className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500"
                            />
                            <span className="text-sm font-medium text-gray-900">
                                Evento activo (visible al público)
                            </span>
                        </label>
                    </div>

                    {/* Actions */}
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
                                    Guardando...
                                </>
                            ) : (
                                editingEvent ? 'Actualizar' : 'Crear Evento'
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
