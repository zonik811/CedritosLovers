'use client';

import { useState } from 'react';
import { Calendar, Users, Trophy, Camera, BarChart3, Clock, CheckCircle } from 'lucide-react';

interface SportsComingSoonProps {
    sport: {
        name: string;
        emoji: string;
        color: string;
        gradient: string;
        description: string;
        whatsappNumber?: string;
    };
}

export default function SportsComingSoon({ sport }: SportsComingSoonProps) {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [submitted, setSubmitted] = useState(false);

    const handleJoinWhatsApp = () => {
        const phone = sport.whatsappNumber || '3001234567'; // Default number
        const message = encodeURIComponent(`Hola! Quiero unirme al grupo de ${sport.name} de Novaterra 🎯`);
        window.open(`https://wa.me/57${phone}?text=${message}`, '_blank');
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitted(true);
        setTimeout(() => handleJoinWhatsApp(), 1000);
    };

    const features = [
        { icon: Calendar, title: 'Eventos & Torneos', description: 'Torneos, entrenamientos y partidos' },
        { icon: Clock, title: 'Reservas de Canchas', description: 'Reserva espacios fácilmente' },
        { icon: Users, title: 'Comunidad', description: 'Conecta con otros jugadores' },
        { icon: Trophy, title: 'Estadísticas', description: 'Tablas y récords' },
        { icon: Calendar, title: 'Noticias', description: 'Últimas novedades del deporte' },
        { icon: Camera, title: 'Galería', description: 'Fotos y videos destacados' },
    ];

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Hero */}
            <section className={`bg-gradient-to-br ${sport.gradient} text-white py-20`}>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <div className="text-8xl mb-6 animate-bounce">{sport.emoji}</div>
                    <h1 className="text-5xl md:text-6xl font-bold mb-4">
                        {sport.name}
                    </h1>
                    <p className="text-xl md:text-2xl text-white/90 max-w-2xl mx-auto mb-8">
                        {sport.description}
                    </p>
                    <div className="inline-block px-6 py-3 bg-white/20 backdrop-blur-sm rounded-full text-lg font-semibold">
                        🚧 Próximamente en Novaterra
                    </div>
                </div>
            </section>

            {/* Coming Features */}
            <section className="py-16 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <h2 className="text-3xl font-bold text-gray-900 text-center mb-4">
                        ¿Qué Vendrá?
                    </h2>
                    <p className="text-gray-600 text-center mb-12 max-w-2xl mx-auto">
                        Estamos construyendo una plataforma completa para la comunidad de {sport.name} en Novaterra
                    </p>

                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {features.map((feature, index) => {
                            const Icon = feature.icon;
                            return (
                                <div key={index} className={`p-6 rounded-xl border-2 border-gray-100 hover:border-${sport.color}-200 hover:shadow-lg transition-all`}>
                                    <div className={`w-12 h-12 bg-gradient-to-br ${sport.gradient} rounded-lg flex items-center justify-center mb-4`}>
                                        <Icon className="text-white" size={24} />
                                    </div>
                                    <h3 className="text-lg font-bold text-gray-900 mb-2">{feature.title}</h3>
                                    <p className="text-gray-600 text-sm">{feature.description}</p>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Join Waiting List */}
            <section className={`py-16 bg-gradient-to-br ${sport.gradient}`}>
                <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
                    {!submitted ? (
                        <div className="bg-white rounded-2xl shadow-2xl p-8">
                            <h2 className="text-3xl font-bold text-gray-900 text-center mb-4">
                                ¡Únete a la Comunidad! 🎯
                            </h2>
                            <p className="text-gray-600 text-center mb-8">
                                Sé de los primeros en enterarte cuando lancemos la sección de {sport.name}
                            </p>

                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-900 mb-1">Nombre</label>
                                    <input
                                        type="text"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        required
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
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
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                                        placeholder="tu@email.com"
                                    />
                                </div>
                                <button
                                    type="submit"
                                    className={`w-full py-4 bg-gradient-to-r ${sport.gradient} text-white rounded-lg font-bold text-lg hover:opacity-90 transition-all transform hover:scale-105 shadow-lg`}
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
                                ¡Bienvenido a la Comunidad! 🎉
                            </h2>
                            <p className="text-gray-600 mb-6">
                                Te estamos redirigiendo a WhatsApp...
                            </p>
                        </div>
                    )}
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-16 bg-gray-50">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <h2 className="text-3xl font-bold text-gray-900 mb-4">
                        ¿Quieres ayudar a construir esta sección?
                    </h2>
                    <p className="text-gray-600 mb-8">
                        Buscamos coordinadores deportivos apasionados que ayuden a organizar la comunidad de {sport.name}
                    </p>
                    <button
                        onClick={handleJoinWhatsApp}
                        className="px-8 py-4 bg-emerald-600 text-white rounded-lg font-semibold hover:bg-emerald-700 transition-colors"
                    >
                        Quiero Ser Coordinador
                    </button>
                </div>
            </section>
        </div>
    );
}
