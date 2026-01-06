'use client';

import { Car, Users, Clock, MapPin, Calendar, Phone } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '@/lib/auth';
import { reserveSeat } from '@/lib/shared-rides-api';
import type { SharedRide } from '@/lib/types';

interface RideCardProps {
    ride: SharedRide;
    onReserve: () => void;
}

export default function RideCard({ ride, onReserve }: RideCardProps) {
    const { user } = useAuth();
    const [reserving, setReserving] = useState(false);

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' });
    };

    const handleReserve = async () => {
        if (!user) {
            window.location.href = '/login';
            return;
        }

        if (confirm(`¿Deseas apartar una plaza en este viaje?\n\nSe abrirá WhatsApp para confirmar con ${ride.driverName}.`)) {
            setReserving(true);
            try {
                await reserveSeat(ride.$id, user.$id, user.name);

                // Open WhatsApp
                const phone = ride.driverPhone.replace(/\D/g, '');
                const message = encodeURIComponent(
                    `Hola ${ride.driverName}, quiero apartar una plaza para el viaje del ${formatDate(ride.date)} a las ${ride.departureTime} (${ride.route}).`
                );
                window.open(`https://wa.me/57${phone}?text=${message}`, '_blank');

                onReserve();
                alert('¡Plaza apartada! Confirma con el conductor por WhatsApp.');
            } catch (error: any) {
                alert(error.message || 'Error al apartar plaza');
            } finally {
                setReserving(false);
            }
        }
    };

    const isFull = ride.availableSeats === 0;
    const isUserReserved = user && ride.reservations.some(r => r.startsWith(user.$id));

    return (
        <div className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
            {/* Header */}
            <div className="p-5 bg-gradient-to-r from-blue-600 to-cyan-600 text-white">
                <div className="flex items-center gap-3 mb-2">
                    <div className="w-12 h-12 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                        <Car size={24} />
                    </div>
                    <div>
                        <h3 className="font-bold text-lg">{ride.driverName}</h3>
                        <p className="text-sm text-blue-100">
                            {ride.vehicleModel} • {ride.vehicleColor} • {ride.vehiclePlate}
                        </p>
                    </div>
                </div>
            </div>

            {/* Content */}
            <div className="p-5 space-y-3">
                <div className="flex items-center gap-2 text-gray-700">
                    <Calendar size={18} className="text-blue-600" />
                    <span className="font-semibold capitalize">{formatDate(ride.date)}</span>
                </div>

                <div className="flex items-center gap-2 text-gray-700">
                    <Clock size={18} className="text-blue-600" />
                    <span>
                        Salida: <strong>{ride.departureTime}</strong>
                        {ride.returnTime && ` • Regreso: ${ride.returnTime}`}
                    </span>
                </div>

                <div className="flex items-center gap-2 text-gray-700">
                    <MapPin size={18} className="text-blue-600" />
                    <span className="font-medium">{ride.route}</span>
                </div>

                <div className="flex items-center gap-2 text-gray-700">
                    <Users size={18} className={ride.availableSeats > 0 ? 'text-green-600' : 'text-red-600'} />
                    <span>
                        <strong className={ride.availableSeats > 0 ? 'text-green-600' : 'text-red-600'}>
                            {ride.availableSeats}
                        </strong> plaza{ride.availableSeats !== 1 ? 's' : ''} disponible{ride.availableSeats !== 1 ? 's' : ''}
                        <span className="text-gray-500 text-sm ml-1">de {ride.totalSeats}</span>
                    </span>
                </div>

                {/* Actions */}
                <div className="pt-3">
                    {isUserReserved ? (
                        <div className="w-full py-3 bg-green-50 text-green-700 rounded-lg text-center font-medium">
                            ✓ Ya tienes una plaza apartada
                        </div>
                    ) : isFull ? (
                        <div className="w-full py-3 bg-gray-100 text-gray-500 rounded-lg text-center font-medium">
                            Lleno
                        </div>
                    ) : (
                        <button
                            onClick={handleReserve}
                            disabled={reserving}
                            className="w-full flex items-center justify-center gap-2 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-50"
                        >
                            <Phone size={18} />
                            {reserving ? 'Apartando...' : 'Apartar Plaza'}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
