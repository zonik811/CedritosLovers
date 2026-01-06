'use client';

import { useState } from 'react';
import { X, Car, Loader2, CheckCircle } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { registerAsDriver } from '@/lib/shared-rides-api';

interface DriverRegistrationModalProps {
    onClose: () => void;
    onSuccess: () => void;
}

export default function DriverRegistrationModal({ onClose, onSuccess }: DriverRegistrationModalProps) {
    const { user } = useAuth();
    const [step, setStep] = useState(1); // 1: form, 2: success
    const [phone, setPhone] = useState('');
    const [vehiclePlate, setVehiclePlate] = useState('');
    const [vehicleModel, setVehicleModel] = useState('');
    const [vehicleColor, setVehicleColor] = useState('');
    const [totalSeats, setTotalSeats] = useState(3);
    const [regularSchedule, setRegularSchedule] = useState('');
    const [saving, setSaving] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user) return;

        setSaving(true);
        try {
            await registerAsDriver({
                userId: user.$id,
                userName: user.name,
                phone,
                vehiclePlate: vehiclePlate.toUpperCase(),
                vehicleModel,
                vehicleColor,
                totalSeats,
                regularSchedule: regularSchedule || undefined,
            });
            setStep(2);
        } catch (error: any) {
            console.error('Error registering driver:', error);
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
                                <h2 className="text-2xl font-bold text-gray-900">Registrarme como Conductor</h2>
                            </div>
                            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                                <X size={24} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-blue-800">
                                <p className="font-semibold mb-1">📋 Proceso de Aprobación</p>
                                <p>Un administrador revisará tu solicitud para verificar que eres residente de Novaterra y validar los datos de tu vehículo.</p>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-900 mb-1">WhatsApp *</label>
                                <input
                                    type="tel"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    required
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                    placeholder="3001234567"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-900 mb-1">Placa *</label>
                                    <input
                                        type="text"
                                        value={vehiclePlate}
                                        onChange={(e) => setVehiclePlate(e.target.value.toUpperCase())}
                                        required
                                        maxLength={6}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 uppercase"
                                        placeholder="ABC123"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-900 mb-1">Color *</label>
                                    <input
                                        type="text"
                                        value={vehicleColor}
                                        onChange={(e) => setVehicleColor(e.target.value)}
                                        required
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                        placeholder="Blanco"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-900 mb-1">Modelo *</label>
                                <input
                                    type="text"
                                    value={vehicleModel}
                                    onChange={(e) => setVehicleModel(e.target.value)}
                                    required
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                    placeholder="Ej: Chevrolet Spark 2020"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-900 mb-1">Plazas Disponibles *</label>
                                <select
                                    value={totalSeats}
                                    onChange={(e) => setTotalSeats(Number(e.target.value))}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                >
                                    <option value={1}>1 plaza</option>
                                    <option value={2}>2 plazas</option>
                                    <option value={3}>3 plazas</option>
                                    <option value={4}>4 plazas</option>
                                    <option value={5}>5 plazas</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-900 mb-1">Horario Regular (Opcional)</label>
                                <textarea
                                    value={regularSchedule}
                                    onChange={(e) => setRegularSchedule(e.target.value)}
                                    rows={2}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-sm"
                                    placeholder="Ej: Lunes a Viernes - Salida 7am, Regreso 5pm"
                                />
                                <p className="text-xs text-gray-500 mt-1">Si tienes un horario fijo, indícalo aquí. De lo contrario, déjalo vacío.</p>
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
                                            Enviando...
                                        </>
                                    ) : (
                                        'Enviar Solicitud'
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
                            <h2 className="text-2xl font-bold text-gray-900 mb-2">¡Solicitud Enviada! 🚗</h2>
                            <p className="text-gray-600">Tu solicitud está en revisión</p>
                        </div>
                        <div className="bg-blue-50 p-4 rounded-lg text-left">
                            <p className="text-sm text-blue-800">
                                <strong>¿Qué sigue?</strong><br />
                                Un administrador revisará tu solicitud y verificará tus datos. Te notificaremos cuando seas aprobado para empezar a publicar viajes.
                            </p>
                        </div>
                        <button
                            onClick={onSuccess}
                            className="px-8 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700"
                        >
                            Entendido
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
