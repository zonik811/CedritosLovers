'use client';

import { useState } from 'react';
import { Heart, Users, Calendar, Baby, Headphones, BookOpen, Sparkles, MessageCircle, CheckCircle, Smile } from 'lucide-react';

export default function MamasPage() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [stage, setStage] = useState('');
    const [submitted, setSubmitted] = useState(false);

    const stages = [
        { id: 'embarazo', name: 'Embarazo', emoji: '🤰' },
        { id: 'bebe', name: 'Bebé (0-2 años)', emoji: '👶' },
        { id: 'nino', name: 'Niño (3-12 años)', emoji: '👧' },
        { id: 'adolescente', name: 'Adolescente', emoji: '🧒' },
    ];

    const resources = [
        { icon: Heart, title: 'Apoyo Emocional', description: 'Grupos de apoyo y consejería' },
        { icon: Baby, title: 'Cuidado Infantil', description: 'Pediatras y especialistas' },
        { icon: Calendar, title: 'Eventos Familiares', description: 'Actividades para mamás y niños' },
        { icon: Users, title: 'Red de Mamás', description: 'Conecta con otras mamás' },
        { icon: BookOpen, title: 'Recursos Educativos', description: 'Tips de crianza y desarrollo' },
        { icon: Sparkles, title: 'Tiempo para Ti', description: 'Spa, yoga y autocuidado' },
    ];

    const tips = [
        { emoji: '💪', title: 'Cuídate', tip: 'Tu bienestar es fundamental para cuidar a otros' },
        { emoji: '👥', title: 'Red de Apoyo', tip: 'No tengas miedo de pedir ayuda' },
        { emoji: '🎯', title: 'Rutinas', tip: 'Las rutinas ayudan a todos en casa' },
        { emoji: '💝', title: 'Amor Propio', tip: 'Eres una mamá increíble, recuérdalo' },
    ];

    const handleJoinWhatsApp = () => {
        const phone = '3001234567';
        const stageText = stage ? stages.find(s => s.id === stage)?.name : 'Maternidad';
        const message = encodeURIComponent(`Hola! Quiero unirme al grupo de mamás de Novaterra 💕 - Etapa: ${stageText}`);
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
            <section className="bg-gradient-to-br from-pink-600 via-rose-600 to-purple-600 text-white py-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <div className="text-8xl mb-6 animate-bounce">💕</div>
                    <h1 className="text-5xl md:text-6xl font-bold mb-4">
                        Comunidad de Mamás
                    </h1>
                    <p className="text-xl md:text-2xl text-pink-100 max-w-2xl mx-auto mb-8">
                        Un espacio de apoyo, tips y conexión para mamás de Novaterra
                    </p>
                    <div className="inline-block px-6 py-3 bg-white/20 backdrop-blur-sm rounded-full text-lg font-semibold">
                        👩‍👧‍👦 Red de Apoyo y Amor 💝
                    </div>
                </div>
            </section>

            {/* Quick Tips */}
            <section className="py-12 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <h2 className="text-3xl font-bold text-gray-900 text-center mb-8">Tips para Mamás</h2>
                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {tips.map((tip, index) => (
                            <div key={index} className="bg-pink-50 rounded-xl p-6 border-2 border-pink-100 hover:border-pink-300 hover:shadow-lg transition-all">
                                <div className="text-5xl mb-3">{tip.emoji}</div>
                                <h3 className="text-lg font-bold text-gray-900 mb-2">{tip.title}</h3>
                                <p className="text-gray-600 text-sm">{tip.tip}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Resources */}
            <section className="py-16 bg-gray-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <h2 className="text-3xl font-bold text-gray-900 text-center mb-4">
                        Recursos para Mamás
                    </h2>
                    <p className="text-gray-600 text-center mb-12 max-w-2xl mx-auto">
                        Todo lo que necesitas para tu viaje de maternidad en Novaterra
                    </p>

                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {resources.map((resource, index) => {
                            const Icon = resource.icon;
                            return (
                                <div key={index} className="p-6 rounded-xl bg-white border-2 border-gray-100 hover:border-pink-200 hover:shadow-lg transition-all">
                                    <div className="w-12 h-12 bg-gradient-to-br from-pink-600 to-purple-600 rounded-lg flex items-center justify-center mb-4">
                                        <Icon className="text-white" size={24} />
                                    </div>
                                    <h3 className="text-lg font-bold text-gray-900 mb-2">{resource.title}</h3>
                                    <p className="text-gray-600 text-sm">{resource.description}</p>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Join Community */}
            <section className="py-16 bg-gradient-to-br from-pink-600 to-purple-600">
                <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
                    {!submitted ? (
                        <div className="bg-white rounded-2xl shadow-2xl p-8">
                            <h2 className="text-3xl font-bold text-gray-900 text-center mb-4">
                                ¡Únete a Nuestra Comunidad! 💕
                            </h2>
                            <p className="text-gray-600 text-center mb-8">
                                Conecta con otras mamás, comparte experiencias y encuentra apoyo
                            </p>

                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-900 mb-1">Tu Nombre</label>
                                    <input
                                        type="text"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        required
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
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
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
                                        placeholder="tu@email.com"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-900 mb-1">Etapa</label>
                                    <select
                                        value={stage}
                                        onChange={(e) => setStage(e.target.value)}
                                        required
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
                                    >
                                        <option value="">Selecciona tu etapa...</option>
                                        {stages.map((s) => (
                                            <option key={s.id} value={s.id}>
                                                {s.emoji} {s.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <button
                                    type="submit"
                                    className="w-full py-4 bg-gradient-to-r from-pink-600 to-purple-600 text-white rounded-lg font-bold text-lg hover:opacity-90 transition-all transform hover:scale-105 shadow-lg"
                                >
                                    Unirme al Grupo de WhatsApp 💬
                                </button>
                            </form>
                        </div>
                    ) : (
                        <div className="bg-white rounded-2xl shadow-2xl p-8 text-center">
                            <div className="w-20 h-20 bg-pink-100 rounded-full flex items-center justify-center mx-auto mb-6">
                                <CheckCircle className="text-pink-600" size={48} />
                            </div>
                            <h2 className="text-3xl font-bold text-gray-900 mb-4">
                                ¡Bienvenida Mamá! 🎉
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
                        ¿Ofreces servicios para mamás?
                    </h2>
                    <p className="text-gray-600 mb-8">
                        Si eres pediatra, psicóloga, doula o tienes un servicio para mamás y familias
                    </p>
                    <button
                        onClick={handleJoinWhatsApp}
                        className="px-8 py-4 bg-pink-600 text-white rounded-lg font-semibold hover:bg-pink-700 transition-colors"
                    >
                        Registrar mi Servicio
                    </button>
                </div>
            </section>
        </div>
    );
}
