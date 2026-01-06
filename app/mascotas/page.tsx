'use client';

import { useState } from 'react';
import { Heart, Users, Calendar, Scissors, Stethoscope, MapPin, Camera, MessageCircle, CheckCircle } from 'lucide-react';

export default function MascotasPage() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [petType, setPetType] = useState('');
    const [submitted, setSubmitted] = useState(false);

    const petTypes = [
        { id: 'perro', name: 'Perro', emoji: '🐕' },
        { id: 'gato', name: 'Gato', emoji: '🐱' },
        { id: 'otro', name: 'Otro', emoji: '🐾' },
    ];

    const services = [
        { icon: Stethoscope, title: 'Veterinarios', description: 'Clínicas y veterinarios recomendados' },
        { icon: Scissors, title: 'Peluquerías', description: 'Grooming y spa para mascotas' },
        { icon: MapPin, title: 'Parques Pet-Friendly', description: 'Espacios para pasear con tu mascota' },
        { icon: Calendar, title: 'Eventos', description: 'Encuentros y actividades para mascotas' },
        { icon: Heart, title: 'Adopciones', description: 'Adopta una mascota o ayuda a encontrar hogar' },
        { icon: Users, title: 'Grupos por Especie', description: 'Comunidad de dueños de perros, gatos, etc.' },
    ];

    const tips = [
        { emoji: '🍖', title: 'Alimentación', tip: 'Consulta con tu vet sobre la mejor dieta para tu mascota' },
        { emoji: '💉', title: 'Vacunas', tip: 'Mantén al día el esquema de vacunación' },
        { emoji: '🏃', title: 'Ejercicio', tip: 'Paseos diarios son esenciales para su salud' },
        { emoji: '🧼', title: 'Higiene', tip: 'Baños regulares y limpieza dental' },
    ];

    const handleJoinWhatsApp = () => {
        const phone = '3001234567';
        const petText = petType ? petTypes.find(p => p.id === petType)?.name : 'Mascota';
        const message = encodeURIComponent(`Hola! Quiero unirme al grupo de dueños de mascotas de Novaterra 🐾 - Mi mascota: ${petText}`);
        window.open(`https://wa.me/57${phone}?text=${message}`, '_blank');
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitted(true);
        setTimeout(() => handleJoinWhatsApp(), 1000);
    };

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Hero */}
            <section className="bg-gradient-to-br from-green-600 via-emerald-600 to-teal-600 text-white py-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <div className="text-8xl mb-6 animate-bounce">🐾</div>
                    <h1 className="text-5xl md:text-6xl font-bold mb-4">
                        Cuidados & Tips para Mascotas
                    </h1>
                    <p className="text-xl md:text-2xl text-green-100 max-w-2xl mx-auto mb-8">
                        Todo lo que necesitas para cuidar mejor a tu mejor amigo en Novaterra
                    </p>
                    <div className="inline-block px-6 py-3 bg-white/20 backdrop-blur-sm rounded-full text-lg font-semibold">
                        🐕 Comunidad Pet-Friendly 🐱
                    </div>
                </div>
            </section>

            {/* Quick Tips */}
            <section className="py-12 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <h2 className="text-3xl font-bold text-gray-900 text-center mb-8">Tips Rápidos</h2>
                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {tips.map((tip, index) => (
                            <div key={index} className="bg-green-50 rounded-xl p-6 border-2 border-green-100 hover:border-green-300 hover:shadow-lg transition-all">
                                <div className="text-5xl mb-3">{tip.emoji}</div>
                                <h3 className="text-lg font-bold text-gray-900 mb-2">{tip.title}</h3>
                                <p className="text-gray-600 text-sm">{tip.tip}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Services */}
            <section className="py-16 bg-gray-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <h2 className="text-3xl font-bold text-gray-900 text-center mb-4">
                        Servicios para tu Mascota
                    </h2>
                    <p className="text-gray-600 text-center mb-12 max-w-2xl mx-auto">
                        Encuentra todo lo que necesitas para el cuidado de tu mascota en Novaterra
                    </p>

                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {services.map((service, index) => {
                            const Icon = service.icon;
                            return (
                                <div key={index} className="p-6 rounded-xl bg-white border-2 border-gray-100 hover:border-green-200 hover:shadow-lg transition-all">
                                    <div className="w-12 h-12 bg-gradient-to-br from-green-600 to-emerald-600 rounded-lg flex items-center justify-center mb-4">
                                        <Icon className="text-white" size={24} />
                                    </div>
                                    <h3 className="text-lg font-bold text-gray-900 mb-2">{service.title}</h3>
                                    <p className="text-gray-600 text-sm">{service.description}</p>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Join Community */}
            <section className="py-16 bg-gradient-to-br from-green-600 to-emerald-600">
                <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
                    {!submitted ? (
                        <div className="bg-white rounded-2xl shadow-2xl p-8">
                            <h2 className="text-3xl font-bold text-gray-900 text-center mb-4">
                                ¡Únete a la Comunidad! 🐾
                            </h2>
                            <p className="text-gray-600 text-center mb-8">
                                Conecta con otros dueños de mascotas, comparte tips y organiza encuentros
                            </p>

                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-900 mb-1">Tu Nombre</label>
                                    <input
                                        type="text"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        required
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                                        placeholder="Tu nombre"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-900 mb-1">Email</label>
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                                        placeholder="tu@email.com"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-900 mb-1">Tipo de Mascota</label>
                                    <select
                                        value={petType}
                                        onChange={(e) => setPetType(e.target.value)}
                                        required
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                                    >
                                        <option value="">Selecciona...</option>
                                        {petTypes.map((type) => (
                                            <option key={type.id} value={type.id}>
                                                {type.emoji} {type.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <button
                                    type="submit"
                                    className="w-full py-4 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg font-bold text-lg hover:opacity-90 transition-all transform hover:scale-105 shadow-lg"
                                >
                                    Unirme al Grupo de WhatsApp 💬
                                </button>
                            </form>
                        </div>
                    ) : (
                        <div className="bg-white rounded-2xl shadow-2xl p-8 text-center">
                            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                                <CheckCircle className="text-green-600" size={48} />
                            </div>
                            <h2 className="text-3xl font-bold text-gray-900 mb-4">
                                ¡Bienvenido! 🎉
                            </h2>
                            <p className="text-gray-600 mb-6">
                                Te estamos redirigiendo a WhatsApp...
                            </p>
                        </div>
                    )}
                </div>
            </section>

            {/* CTA */}
            <section className="py-16 bg-white">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <h2 className="text-3xl font-bold text-gray-900 mb-4">
                        ¿Tienes un servicio para mascotas?
                    </h2>
                    <p className="text-gray-600 mb-8">
                        Si eres veterinario, groomer o tienes un servicio relacionado con mascotas
                    </p>
                    <button
                        onClick={handleJoinWhatsApp}
                        className="px-8 py-4 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-colors"
                    >
                        Registrar mi Servicio
                    </button>
                </div>
            </section>
        </div>
    );
}
