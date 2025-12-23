'use client';

import { useEffect, useState } from 'react';
import { databases, DATABASE_ID, COLLECTION_IDS } from '@/lib/appwrite';
import { Query } from 'appwrite';
import { Bus, Clock, MapPin, Loader2 } from 'lucide-react';
import type { BusRoute } from '@/lib/types';

export default function BusSchedulesPage() {
    const [routes, setRoutes] = useState<BusRoute[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadSchedules();
    }, []);

    async function loadSchedules() {
        try {
            const response = await databases.listDocuments(
                DATABASE_ID,
                COLLECTION_IDS.BUS_ROUTES,
                [Query.equal('isActive', true), Query.orderAsc('order')]
            );
            setRoutes(response.documents as unknown as BusRoute[]);
        } catch (error) {
            console.error('Error loading bus schedules:', error);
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
                        <Bus className="text-white" size={32} />
                    </div>
                    <h1 className="text-4xl font-bold text-gray-900 mb-2">
                        Horarios de Buses
                    </h1>
                    <p className="text-gray-600 text-lg">
                        Consulta los horarios de transporte desde Novaterra
                    </p>
                </div>

                {/* Bus Routes */}
                {routes.length === 0 ? (
                    <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
                        <Bus className="text-gray-400 mx-auto mb-4" size={64} />
                        <h3 className="text-xl font-semibold text-gray-900 mb-2">
                            No hay horarios disponibles
                        </h3>
                        <p className="text-gray-600">
                            Los horarios de buses se publicarán próximamente
                        </p>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {routes.map((route) => (
                            <div
                                key={route.$id}
                                className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow"
                            >
                                {/* Route Header */}
                                <div className="bg-gradient-to-r from-emerald-600 to-emerald-700 px-6 py-4">
                                    <div className="flex items-center gap-3">
                                        <Bus className="text-white" size={28} />
                                        <h2 className="text-2xl font-bold text-white">
                                            {route.routeName}
                                        </h2>
                                    </div>
                                    {route.description && (
                                        <p className="text-emerald-100 mt-2">
                                            {route.description}
                                        </p>
                                    )}
                                </div>

                                {/* Schedule Section */}
                                <div className="p-6">
                                    <div className="flex items-start gap-3 mb-4">
                                        <Clock className="text-emerald-600 mt-1" size={24} />
                                        <div className="flex-1">
                                            <h3 className="font-semibold text-gray-900 mb-2">
                                                Horarios
                                            </h3>
                                            <div className="prose prose-sm max-w-none">
                                                <pre className="whitespace-pre-wrap font-sans text-gray-700 bg-gray-50 p-4 rounded-lg">
                                                    {route.schedule}
                                                </pre>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Stops if available */}
                                    {route.stops && (() => {
                                        try {
                                            const stopsArray = typeof route.stops === 'string'
                                                ? JSON.parse(route.stops)
                                                : route.stops;
                                            return stopsArray.length > 0 && (
                                                <div className="flex items-start gap-3 mt-4 pt-4 border-t border-gray-200">
                                                    <MapPin className="text-emerald-600 mt-1" size={24} />
                                                    <div className="flex-1">
                                                        <h3 className="font-semibold text-gray-900 mb-2">
                                                            Paradas
                                                        </h3>
                                                        <div className="flex flex-wrap gap-2">
                                                            {stopsArray.map((stop: string, index: number) => (
                                                                <span
                                                                    key={index}
                                                                    className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-sm"
                                                                >
                                                                    {stop}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        } catch (e) {
                                            return null;
                                        }
                                    })()}
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Info Note */}
                <div className="mt-8 bg-blue-50 border border-blue-200 rounded-xl p-6">
                    <p className="text-blue-800 text-sm">
                        <strong>Nota:</strong> Los horarios pueden variar según condiciones climáticas
                        o festivos. Para información actualizada, consulta directamente con el conductor.
                    </p>
                </div>
            </div>
        </div>
    );
}
