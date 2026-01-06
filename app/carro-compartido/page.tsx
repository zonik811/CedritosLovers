'use client';

import { useState, useEffect } from 'react';
import { Car, Plus, Users, Clock, MapPin, Loader2 } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { getActiveRides, getDriverByUserId } from '@/lib/shared-rides-api';
import type { SharedRide, Driver } from '@/lib/types';
import RideCard from '@/components/RideCard';
import DriverRegistrationModal from '@/components/DriverRegistrationModal';
import CreateRideModal from '@/components/CreateRideModal';

export default function CarroCompartidoPage() {
    const { user } = useAuth();
    const [rides, setRides] = useState<SharedRide[]>([]);
    const [loading, setLoading] = useState(true);
    const [userDriver, setUserDriver] = useState<Driver | null>(null);
    const [showRegistrationModal, setShowRegistrationModal] = useState(false);
    const [showCreateRideModal, setShowCreateRideModal] = useState(false);

    useEffect(() => {
        loadRides();
        if (user) {
            checkDriverStatus();
        }
    }, [user]);

    async function loadRides() {
        setLoading(true);
        try {
            const data = await getActiveRides();
            setRides(data);
        } catch (error) {
            console.error('Error loading rides:', error);
        } finally {
            setLoading(false);
        }
    }

    async function checkDriverStatus() {
        if (!user) return;
        try {
            const driver = await getDriverByUserId(user.$id);
            setUserDriver(driver);
        } catch (error) {
            console.error('Error checking driver status:', error);
        }
    }

    const handlePublishClick = () => {
        if (!user) {
            window.location.href = '/login';
            return;
        }

        if (!userDriver) {
            setShowRegistrationModal(true);
        } else if (userDriver.status === 'pending') {
            alert('Tu solicitud está pendiente de aprobación por un administrador.');
        } else if (userDriver.status === 'rejected') {
            alert('Tu solicitud fue rechazada. Contacta a un administrador para más información.');
        } else if (userDriver.status === 'approved') {
            setShowCreateRideModal(true);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Hero */}
            <section className="bg-gradient-to-br from-blue-600 via-cyan-600 to-teal-600 text-white py-16">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <h1 className="text-4xl md:text-5xl font-bold mb-4">
                        🚗 Carro Compartido
                    </h1>
                    <p className="text-xl text-blue-100 max-w-2xl mx-auto mb-8">
                        Comparte tu viaje con vecinos de Novaterra. ¡Ahorra dinero y ayuda al medio ambiente!
                    </p>
                    <button
                        onClick={handlePublishClick}
                        className="inline-flex items-center gap-2 px-8 py-4 bg-white text-blue-600 rounded-lg font-semibold text-lg hover:bg-blue-50 transition-all transform hover:scale-105 shadow-xl"
                    >
                        <Plus size={24} />
                        {userDriver?.status === 'approved' ? 'Publicar Viaje' : 'Registrarme como Conductor'}
                    </button>
                    {userDriver?.status === 'pending' && (
                        <p className="mt-4 text-sm text-blue-200">
                            ⏳ Tu solicitud está en revisión
                        </p>
                    )}
                </div>
            </section>

            {/* Info Cards */}
            <section className="py-8 bg-white border-b">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid md:grid-cols-3 gap-6">
                        <div className="flex items-center gap-4 p-4 bg-blue-50 rounded-lg">
                            <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center">
                                <Car className="text-white" size={24} />
                            </div>
                            <div>
                                <h3 className="font-bold text-gray-900">Conductores Verificados</h3>
                                <p className="text-sm text-gray-600">Todos los conductores son aprobados por admin</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-4 p-4 bg-green-50 rounded-lg">
                            <div className="w-12 h-12 bg-green-600 rounded-full flex items-center justify-center">
                                <Users className="text-white" size={24} />
                            </div>
                            <div>
                                <h3 className="font-bold text-gray-900">Comunidad Segura</h3>
                                <p className="text-sm text-gray-600">Solo residentes de Novaterra</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-4 p-4 bg-purple-50 rounded-lg">
                            <div className="w-12 h-12 bg-purple-600 rounded-full flex items-center justify-center">
                                <Clock className="text-white" size={24} />
                            </div>
                            <div>
                                <h3 className="font-bold text-gray-900">Flexible y Fácil</h3>
                                <p className="text-sm text-gray-600">Reserva plazas por WhatsApp</p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Rides List */}
            <section className="py-12">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <h2 className="text-2xl font-bold text-gray-900 mb-6">
                        Viajes Disponibles
                    </h2>

                    {loading ? (
                        <div className="flex items-center justify-center py-20">
                            <Loader2 className="animate-spin text-blue-600" size={48} />
                        </div>
                    ) : rides.length === 0 ? (
                        <div className="text-center py-20 bg-white rounded-lg shadow">
                            <Car className="mx-auto text-gray-400 mb-4" size={64} />
                            <h3 className="text-2xl font-bold text-gray-900 mb-2">
                                No hay viajes disponibles
                            </h3>
                            <p className="text-gray-600 mb-6">
                                Sé el primero en publicar un viaje
                            </p>
                        </div>
                    ) : (
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {rides.map((ride) => (
                                <RideCard key={ride.$id} ride={ride} onReserve={loadRides} />
                            ))}
                        </div>
                    )}
                </div>
            </section>

            {/* Modals */}
            {showRegistrationModal && (
                <DriverRegistrationModal
                    onClose={() => setShowRegistrationModal(false)}
                    onSuccess={() => {
                        setShowRegistrationModal(false);
                        checkDriverStatus();
                    }}
                />
            )}

            {showCreateRideModal && userDriver && (
                <CreateRideModal
                    driver={userDriver}
                    onClose={() => setShowCreateRideModal(false)}
                    onSuccess={() => {
                        setShowCreateRideModal(false);
                        loadRides();
                    }}
                />
            )}
        </div>
    );
}
