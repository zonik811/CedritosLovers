'use client';

import { useState } from 'react';
import { X, Car, Loader2, CheckCircle, Calendar, Clock, MapPin } from 'lucide-react';
import { createRide } from '@/lib/shared-rides-api';
import type { Driver } from '@/lib/types';

interface CreateRideModalProps {
    driver: Driver;
    onClose: () => void;
    onSuccess: () => void;
}

export default function CreateRideModal({ driver, onClose, onSuccess }: CreateRideModalProps) {
    const [step, setStep] = useState(1); // 1: form, 2: success
    const [date, setDate] = useState('');
    const [departureTime, setDepartureTime] = useState('');
    const [returnTime, setReturnTime] = useState('');
    const [route, setRoute] = useState('');
    const [seats, setSeats] = useState(driver.totalSeats);
    const [saving, setSaving] = useState(false);

    // Get tomorrow's date as minimum
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const minDate = tomorrow.toISOString().split('T')[0];

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        setSaving(true);
        try {
            await createRide({
                driverId: driver.$id,
                driverName: driver.userName,
                driverPhone: driver.phone,
                vehiclePlate: driver.vehiclePlate,
                vehicleModel: driver.vehicleModel,
                vehicleColor: driver.vehicleColor,
                date,
                departureTime,
                returnTime: returnTime || undefined,
                route,
                totalSeats: seats,
            });
            setStep(2);
        } catch (error: any) {
            console.error('Error creating ride:', error);
            alert(`Error: ${error.message}`);
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
                {step === 1 ? (
                    <>
                        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
                            <div className="flex items-center gap-3">
                                <Car className="text-blue-600" size={28} />
                                <h2 className="text-2xl font-bold text-gray-900">Publicar Viaje</h2>
                            </div>
                            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                                <X size={24} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                <p className="text-sm text-blue-800 font-medium">
                                    {driver.vehicleModel} • {driver.vehicleColor} • {driver.vehiclePlate}
                                </p>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-900 mb-1 flex items-center gap-2">
                                    <Calendar size={16} />
                                    Fecha del Viaje *
                                </label>
                                <input
                                    type="date"
                                    value={date}
                                    onChange={(e) => setDate(e.target.value)}
                                    min={minDate}
                                    required
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-900 mb-1 flex items-center gap-2">
                                        <Clock size={16} />
                                        Hora Salida *
                                    </label>
                                    <input
                                        type="time"
                                        value={departureTime}
                                        onChange={(e) => setDepartureTime(e.target.value)}
                                        required
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-900 mb-1">
                                        Hora Regreso
                                    </label>
                                    <input
                                        type="time"
                                        value={returnTime}
                                        onChange={(e) => setReturnTime(e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                    />
                                    <p className="text-xs text-gray-500 mt-1">Opcional</p>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-900 mb-1 flex items-center gap-2">
                                    <MapPin size={16} />
                                    Ruta *
                                </label>
                                <input
                                    type="text"
                                    value={route}
                                    onChange={(e) => setRoute(e.target.value)}
                                    required
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                    placeholder="Ej: Novaterra → Centro → Novaterra"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-900 mb-1">Plazas Disponibles *</label>
                                <select
                                    value={seats}
                                    onChange={(e) => setSeats(Number(e.target.value))}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                >
                                    {Array.from({ length: driver.totalSeats }, (_, i) => i + 1).map((n) => (
                                        <option key={n} value={n}>
                                            {n} plaza{n > 1 ? 's' : ''}
                                        </option>
                                    ))}
                                </select>
                                <p className="text-xs text-gray-500 mt-1">
                                    Tu vehículo tiene {driver.totalSeats} plazas máximo
                                </p>
                            </div>

                            <div className="bg-green-50 border border-green-200 rounded-lg p-3 text-sm text-green-800">
                                <p>
                                    <strong>💚 Servicio Gratuito</strong><br />
                                    Este es un servicio comunitario. Los pasajeros te contactarán por WhatsApp ({driver.phone}).
                                </p>
                            </div>

                            <div className="flex gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={onClose}
                                    className="flex-1 py-2 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="flex-1 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2"
                                >
                                    {saving ? (
                                        <>
                                            <Loader2 className="animate-spin" size={18} />
                                            Publicando...
                                        </>
                                    ) : (
                                        <>
                                            <Car size={18} />
                                            Publicar Viaje
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </>
                ) : (
                    <div className="p-8 text-center space-y-6">
                        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                            <CheckCircle className="text-green-600" size={48} />
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold text-gray-900 mb-2">¡Viaje Publicado! 🚗</h2>
                            <p className="text-gray-600">Tu viaje ya está disponible para la comunidad</p>
                        </div>
                        <div className="bg-blue-50 p-4 rounded-lg text-left">
                            <p className="text-sm text-blue-800">
                                Los usuarios interesados te contactarán por WhatsApp para apartar plaza. Revisa tu teléfono regularmente.
                            </p>
                        </div>
                        <button
                            onClick={onSuccess}
                            className="px-8 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700"
                        >
                            Ver Viajes
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
