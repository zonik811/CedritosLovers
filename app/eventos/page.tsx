'use client';

import { useEffect, useState } from 'react';
import { databases, DATABASE_ID, COLLECTION_IDS } from '@/lib/appwrite';
import { Query } from 'appwrite';
import { Calendar as CalendarIcon, MapPin, Loader2, Clock } from 'lucide-react';
import type { Event } from '@/lib/types';

export default function EventsPage() {
    const [events, setEvents] = useState<Event[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadEvents();
    }, []);

    async function loadEvents() {
        try {
            const response = await databases.listDocuments(
                DATABASE_ID,
                COLLECTION_IDS.EVENTS,
                [
                    Query.equal('isActive', true),
                    Query.orderAsc('eventDate'),
                    Query.limit(50)
                ]
            );
            setEvents(response.documents as unknown as Event[]);
        } catch (error) {
            console.error('Error loading events:', error);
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
                        <CalendarIcon className="text-white" size={32} />
                    </div>
                    <h1 className="text-4xl font-bold text-gray-900 mb-2">
                        Eventos de la Comunidad
                    </h1>
                    <p className="text-gray-600 text-lg">
                        Participa en las actividades de Novaterra
                    </p>
                </div>

                {/* Events List */}
                {events.length === 0 ? (
                    <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
                        <CalendarIcon className="text-gray-400 mx-auto mb-4" size={64} />
                        <h3 className="text-xl font-semibold text-gray-900 mb-2">
                            No hay eventos próximos
                        </h3>
                        <p className="text-gray-600">
                            Los eventos se publicarán próximamente
                        </p>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {events.map((event) => (
                            <div
                                key={event.$id}
                                className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow"
                            >
                                {/* Image if available */}
                                {event.image && (
                                    <div className="h-64 overflow-hidden">
                                        <img
                                            src={event.image}
                                            alt={event.title}
                                            className="w-full h-full object-cover"
                                        />
                                    </div>
                                )}

                                {/* Content */}
                                <div className="p-6">
                                    {/* Category badge if available */}
                                    {event.category && (
                                        <span className="inline-block px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-sm font-medium mb-3">
                                            {event.category}
                                        </span>
                                    )}

                                    <h2 className="text-2xl font-bold text-gray-900 mb-3">
                                        {event.title}
                                    </h2>

                                    <div className="flex flex-col gap-2 text-sm text-gray-600 mb-4">
                                        <div className="flex items-center gap-2">
                                            <CalendarIcon size={16} />
                                            <span>
                                                {new Date(event.eventDate).toLocaleDateString('es-ES', {
                                                    weekday: 'long',
                                                    year: 'numeric',
                                                    month: 'long',
                                                    day: 'numeric'
                                                })}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Clock size={16} />
                                            <span>
                                                {new Date(event.eventDate).toLocaleTimeString('es-ES', {
                                                    hour: '2-digit',
                                                    minute: '2-digit'
                                                })}
                                                {event.endDate && ` - ${new Date(event.endDate).toLocaleTimeString('es-ES', {
                                                    hour: '2-digit',
                                                    minute: '2-digit'
                                                })}`}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <MapPin size={16} />
                                            <span>{event.location}</span>
                                        </div>
                                    </div>

                                    <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                                        {event.description}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
