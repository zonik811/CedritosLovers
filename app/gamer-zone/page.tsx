'use client';

import { useState } from 'react';
import { Gamepad2, Trophy, Users, Calendar, Twitch, MessageCircle, ChevronRight, CheckCircle } from 'lucide-react';

export default function GamerZonePage() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [selectedPlatform, setSelectedPlatform] = useState('');
    const [submitted, setSubmitted] = useState(false);

    const platforms = [
        { id: 'ps5', name: 'PlayStation 5', emoji: '🎮', color: 'from-blue-600 to-indigo-600' },
        { id: 'xbox', name: 'Xbox Series', emoji: '🟢', color: 'from-green-600 to-emerald-600' },
        { id: 'pc', name: 'PC Gaming', emoji: '💻', color: 'from-purple-600 to-pink-600' },
        { id: 'switch', name: 'Nintendo Switch', emoji: '🔴', color: 'from-red-600 to-orange-600' },
    ];

    const popularGames = [
        { name: 'FIFA 24', icon: '⚽', category: 'Sports' },
        { name: 'Call of Duty', icon: '🔫', category: 'FPS' },
        { name: 'Fortnite', icon: '🏗️', category: 'Battle Royale' },
        { name: 'League of Legends', icon: '⚔️', category: 'MOBA' },
        { name: 'Minecraft', icon: '🧱', category: 'Sandbox' },
        { name: 'Rocket League', icon: '🚗', category: 'Sports' },
    ];

    const features = [
        { icon: Trophy, title: 'Torneos Gaming', description: 'Compite en torneos oficiales con premios' },
        { icon: Users, title: 'Comunidad Activa', description: 'Grupos por juego y consola' },
        { icon: Calendar, title: 'Eventos Semanales', description: 'Partidas y competencias regulares' },
        { icon: Twitch, title: 'Streaming', description: 'Streams de la comunidad' },
        { icon: MessageCircle, title: 'Discord & WhatsApp', description: 'Comunicación instantánea' },
        { icon: Gamepad2, title: 'Gaming Lounge', description: 'Espacio físico para jugar' },
    ];

    const handleJoinWhatsApp = () => {
        const phone = '3001234567'; // Default number
        const platformText = selectedPlatform ? platforms.find(p => p.id === selectedPlatform)?.name : 'Gaming';
        const message = encodeURIComponent(`Hola! Quiero unirme a Gamer Zone de Novaterra 🎮 - Plataforma: ${platformText}`);
        window.open(`https://wa.me/57${phone}?text=${message}`, '_blank');
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitted(true);
        setTimeout(() => handleJoinWhatsApp(), 1000);
    };

    return (
        <div className="min-h-screen bg-gray-900 text-white">
            {/* Hero */}
            <section className="relative bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900 py-20 overflow-hidden">
                <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10"></div>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
                    <div className="text-8xl mb-6 animate-pulse">🎮</div>
                    <h1 className="text-5xl md:text-7xl font-bold mb-4 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                        Gamer Zone
                    </h1>
                    <p className="text-xl md:text-2xl text-purple-200 max-w-2xl mx-auto mb-8">
                        La comunidad gaming más grande de Novaterra. Torneos, eventos y diversión sin límites.
                    </p>
                    <div className="inline-flex items-center gap-2 px-6 py-3 bg-white/10 backdrop-blur-sm rounded-full text-lg font-semibold border border-white/20">
                        <Gamepad2 size={24} />
                        <span>¡Próximamente en Novaterra!</span>
                    </div>
                </div>
            </section>

            {/* Platforms */}
            <section className="py-12 bg-gray-900">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <h2 className="text-3xl font-bold text-center mb-8">Plataformas Soportadas</h2>
                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                        {platforms.map((platform) => (
                            <div key={platform.id} className={`p-6 rounded-xl bg-gradient-to-br ${platform.color} hover:scale-105 transition-transform cursor-pointer`}>
                                <div className="text-5xl mb-3">{platform.emoji}</div>
                                <h3 className="text-xl font-bold">{platform.name}</h3>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Popular Games */}
            <section className="py-12 bg-gray-800">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <h2 className="text-3xl font-bold text-center mb-8">Juegos Populares</h2>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                        {popularGames.map((game, index) => (
                            <div key={index} className="bg-gray-700 rounded-lg p-4 text-center hover:bg-gray-600 transition-colors">
                                <div className="text-4xl mb-2">{game.icon}</div>
                                <h4 className="font-semibold text-sm mb-1">{game.name}</h4>
                                <p className="text-xs text-gray-400">{game.category}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Features */}
            <section className="py-16 bg-gray-900">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <h2 className="text-3xl font-bold text-center mb-4">¿Qué Incluye?</h2>
                    <p className="text-gray-400 text-center mb-12 max-w-2xl mx-auto">
                        Todo lo que necesitas para conectar con otros gamers de Novaterra
                    </p>

                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {features.map((feature, index) => {
                            const Icon = feature.icon;
                            return (
                                <div key={index} className="p-6 rounded-xl bg-gray-800 border border-gray-700 hover:border-purple-500 hover:shadow-lg hover:shadow-purple-500/20 transition-all">
                                    <div className="w-12 h-12 bg-gradient-to-br from-purple-600 to-pink-600 rounded-lg flex items-center justify-center mb-4">
                                        <Icon className="text-white" size={24} />
                                    </div>
                                    <h3 className="text-lg font-bold mb-2">{feature.title}</h3>
                                    <p className="text-gray-400 text-sm">{feature.description}</p>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Join Form */}
            <section className="py-16 bg-gradient-to-br from-purple-900 to-indigo-900">
                <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
                    {!submitted ? (
                        <div className="bg-gray-800 rounded-2xl shadow-2xl p-8 border border-gray-700">
                            <h2 className="text-3xl font-bold text-center mb-4">
                                ¡Únete a la Comunidad! 🎮
                            </h2>
                            <p className="text-gray-400 text-center mb-8">
                                Sé de los primeros en unirte a Gamer Zone Novaterra
                            </p>

                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-semibold mb-1">Nombre</label>
                                    <input
                                        type="text"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        required
                                        className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-white"
                                        placeholder="Tu nombre gamer"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold mb-1">Email</label>
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                        className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-white"
                                        placeholder="tu@email.com"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold mb-1">Plataforma Principal</label>
                                    <select
                                        value={selectedPlatform}
                                        onChange={(e) => setSelectedPlatform(e.target.value)}
                                        required
                                        className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-white"
                                    >
                                        <option value="">Selecciona tu plataforma</option>
                                        {platforms.map((platform) => (
                                            <option key={platform.id} value={platform.id}>
                                                {platform.emoji} {platform.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <button
                                    type="submit"
                                    className="w-full py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg font-bold text-lg hover:opacity-90 transition-all transform hover:scale-105 shadow-lg"
                                >
                                    Unirme al Grupo de WhatsApp 💬
                                </button>
                            </form>
                        </div>
                    ) : (
                        <div className="bg-gray-800 rounded-2xl shadow-2xl p-8 text-center border border-gray-700">
                            <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                                <CheckCircle className="text-green-400" size={48} />
                            </div>
                            <h2 className="text-3xl font-bold mb-4">
                                ¡Bienvenido a Gamer Zone! 🎉
                            </h2>
                            <p className="text-gray-400 mb-6">
                                Te estamos redirigiendo a WhatsApp...
                            </p>
                        </div>
                    )}
                </div>
            </section>

            {/* CTA */}
            <section className="py-16 bg-gray-900">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <h2 className="text-3xl font-bold mb-4">
                        ¿Quieres organizar torneos?
                    </h2>
                    <p className="text-gray-400 mb-8">
                        Buscamos organizadores de torneos y líderes de comunidad gaming
                    </p>
                    <button
                        onClick={handleJoinWhatsApp}
                        className="px-8 py-4 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700 transition-colors inline-flex items-center gap-2"
                    >
                        <Trophy size={20} />
                        Quiero Ser Organizador
                    </button>
                </div>
            </section>
        </div>
    );
}
