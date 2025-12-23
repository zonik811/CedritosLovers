'use client';

import { useState } from 'react';
import { databases, DATABASE_ID, COLLECTION_IDS } from '@/lib/appwrite';
import { ID } from 'appwrite';
import { X, Loader2, Plus } from 'lucide-react';
import type { News } from '@/lib/types';

interface NewsFormModalProps {
    onClose: () => void;
    onSuccess: () => void;
    editingNews?: News;
}

export default function NewsFormModal({ onClose, onSuccess, editingNews }: NewsFormModalProps) {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [formData, setFormData] = useState({
        title: editingNews?.title || '',
        content: editingNews?.content || '',
        excerpt: editingNews?.excerpt || '',
        image: editingNews?.image || '',
        isPublished: editingNews?.isPublished ?? true,
    });

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const newsData = {
                ...formData,
                authorId: 'admin', // TODO: usar el ID del admin actual
                publishedAt: editingNews?.publishedAt || new Date().toISOString(),
            };

            if (editingNews) {
                // Update existing
                await databases.updateDocument(
                    DATABASE_ID,
                    COLLECTION_IDS.NEWS,
                    editingNews.$id,
                    formData
                );
            } else {
                // Create new
                await databases.createDocument(
                    DATABASE_ID,
                    COLLECTION_IDS.NEWS,
                    ID.unique(),
                    newsData
                );
            }

            onSuccess();
            onClose();
        } catch (err: any) {
            setError(err.message || 'Error al guardar la noticia');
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
                        {editingNews ? 'Editar Noticia' : 'Nueva Noticia'}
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
                            Título *
                        </label>
                        <input
                            type="text"
                            value={formData.title}
                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                            required
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                            placeholder="Título de la noticia"
                        />
                    </div>

                    {/* Excerpt */}
                    <div className="mb-6">
                        <label className="block text-sm font-semibold text-gray-900 mb-2">
                            Resumen *
                        </label>
                        <textarea
                            value={formData.excerpt}
                            onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
                            required
                            rows={3}
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                            placeholder="Breve resumen de la noticia"
                        />
                    </div>

                    {/* Content */}
                    <div className="mb-6">
                        <label className="block text-sm font-semibold text-gray-900 mb-2">
                            Contenido *
                        </label>
                        <textarea
                            value={formData.content}
                            onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                            required
                            rows={8}
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                            placeholder="Contenido completo de la noticia"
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

                    {/* Published */}
                    <div className="mb-6">
                        <label className="flex items-center gap-2">
                            <input
                                type="checkbox"
                                checked={formData.isPublished}
                                onChange={(e) => setFormData({ ...formData, isPublished: e.target.checked })}
                                className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500"
                            />
                            <span className="text-sm font-medium text-gray-900">
                                Publicar inmediatamente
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
                                editingNews ? 'Actualizar' : 'Publicar'
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
