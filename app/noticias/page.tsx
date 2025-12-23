'use client';

import { useEffect, useState } from 'react';
import { databases, DATABASE_ID, COLLECTION_IDS } from '@/lib/appwrite';
import { Query } from 'appwrite';
import { Calendar, User, Loader2, Newspaper } from 'lucide-react';
import type { News } from '@/lib/types';

export default function NewsPage() {
    const [news, setNews] = useState<News[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadNews();
    }, []);

    async function loadNews() {
        try {
            const response = await databases.listDocuments(
                DATABASE_ID,
                COLLECTION_IDS.NEWS,
                [
                    Query.equal('isPublished', true),
                    Query.orderDesc('publishedAt'),
                    Query.limit(20)
                ]
            );
            setNews(response.documents as unknown as News[]);
        } catch (error) {
            console.error('Error loading news:', error);
        } finally {
            setLoading(false);
        }
    }

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Loader2 className="animate-spin text-emerald-600" size={48} />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-blue-50 py-12 px-4">
            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="text-center mb-12">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-emerald-600 rounded-full mb-4">
                        <Newspaper className="text-white" size={32} />
                    </div>
                    <h1 className="text-4xl font-bold text-gray-900 mb-2">
                        Noticias de la Comunidad
                    </h1>
                    <p className="text-gray-600 text-lg">
                        Mantente informado sobre lo que pasa en Novaterra
                    </p>
                </div>

                {/* News List */}
                {news.length === 0 ? (
                    <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
                        <Newspaper className="text-gray-400 mx-auto mb-4" size={64} />
                        <h3 className="text-xl font-semibold text-gray-900 mb-2">
                            No hay noticias disponibles
                        </h3>
                        <p className="text-gray-600">
                            Las noticias se publicarán próximamente
                        </p>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {news.map((article) => (
                            <article
                                key={article.$id}
                                className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow"
                            >
                                {/* Image if available */}
                                {article.image && (
                                    <div className="h-64 overflow-hidden">
                                        <img
                                            src={article.image}
                                            alt={article.title}
                                            className="w-full h-full object-cover"
                                        />
                                    </div>
                                )}

                                {/* Content */}
                                <div className="p-6">
                                    <h2 className="text-2xl font-bold text-gray-900 mb-3">
                                        {article.title}
                                    </h2>

                                    <div className="flex items-center gap-4 text-sm text-gray-600 mb-4">
                                        <div className="flex items-center gap-1">
                                            <Calendar size={16} />
                                            <span>
                                                {new Date(article.publishedAt).toLocaleDateString('es-ES', {
                                                    year: 'numeric',
                                                    month: 'long',
                                                    day: 'numeric'
                                                })}
                                            </span>
                                        </div>
                                    </div>

                                    <p className="text-gray-700 mb-4 leading-relaxed">
                                        {article.excerpt}
                                    </p>

                                    <div className="prose prose-sm max-w-none text-gray-700">
                                        <div
                                            className="whitespace-pre-wrap"
                                            dangerouslySetInnerHTML={{ __html: article.content }}
                                        />
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
