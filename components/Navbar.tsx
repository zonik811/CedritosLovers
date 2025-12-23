'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { Menu, X } from 'lucide-react';
import { useState } from 'react';

export default function Navbar() {
    const pathname = usePathname();
    const { user, loading, logout } = useAuth();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const navigation = [
        { name: 'Inicio', href: '/' },
        { name: 'Catálogo', href: '/catalogo' },
        { name: 'Noticias', href: '/noticias' },
        { name: 'Eventos', href: '/eventos' },
        { name: 'Rutas de Bus', href: '/rutas-bus' },
    ];

    return (
        <nav className="bg-white shadow-md sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16">
                    <div className="flex items-center">
                        <Link href="/" className="flex items-center space-x-2">
                            <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-lg flex items-center justify-center">
                                <span className="text-white font-bold text-xl">N</span>
                            </div>
                            <span className="font-bold text-xl text-gray-900">Novaterra</span>
                        </Link>
                    </div>

                    {/* Desktop Navigation */}
                    <div className="hidden md:flex md:items-center space-x-8">
                        <Link
                            href="/"
                            className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${pathname === '/'
                                ? 'text-emerald-600 bg-emerald-50'
                                : 'text-gray-700 hover:text-emerald-600 hover:bg-gray-50'
                                }`}
                        >
                            Inicio
                        </Link>
                        <Link
                            href="/catalogo"
                            className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${pathname === '/catalogo'
                                ? 'text-emerald-600 bg-emerald-50'
                                : 'text-gray-700 hover:text-emerald-600 hover:bg-gray-50'
                                }`}
                        >
                            Catálogo
                        </Link>
                        <Link
                            href="/noticias"
                            className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${pathname === '/noticias'
                                ? 'text-emerald-600 bg-emerald-50'
                                : 'text-gray-700 hover:text-emerald-600 hover:bg-gray-50'
                                }`}
                        >
                            Noticias
                        </Link>
                        <Link
                            href="/eventos"
                            className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${pathname === '/eventos'
                                ? 'text-emerald-600 bg-emerald-50'
                                : 'text-gray-700 hover:text-emerald-600 hover:bg-gray-50'
                                }`}
                        >
                            Eventos
                        </Link>
                        <Link
                            href="/horarios-buses"
                            className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${pathname === '/horarios-buses'
                                ? 'text-emerald-600 bg-emerald-50'
                                : 'text-gray-700 hover:text-emerald-600 hover:bg-gray-50'
                                }`}
                        >
                            Horarios de Buses
                        </Link>
                        <Link
                            href="/solicitar-tienda"
                            className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium"
                        >
                            Solicitar Tienda
                        </Link>

                        {/* Auth Buttons */}
                        {!loading && (
                            user ? (
                                <div className="flex items-center gap-3">
                                    <Link
                                        href="/admin"
                                        className="px-4 py-2 text-gray-700 hover:text-emerald-600 font-medium transition-colors"
                                    >
                                        Admin
                                    </Link>
                                    <span className="text-sm text-gray-700">
                                        Hola, <span className="font-semibold">{user.name}</span>
                                    </span>
                                    <button
                                        onClick={logout}
                                        className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium"
                                    >
                                        Salir
                                    </button>
                                </div>
                            ) : (
                                <div className="flex items-center gap-2">
                                    <Link
                                        href="/login"
                                        className="px-4 py-2 text-emerald-600 hover:text-emerald-700 font-medium"
                                    >
                                        Iniciar Sesión
                                    </Link>
                                    <Link
                                        href="/register"
                                        className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium"
                                    >
                                        Registrarse
                                    </Link>
                                </div>
                            )
                        )}
                    </div>

                    {/* Mobile menu button */}
                    <div className="md:hidden flex items-center">
                        <button
                            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                            className="p-2 rounded-md text-gray-700 hover:bg-gray-100"
                        >
                            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Navigation */}
            {mobileMenuOpen && (
                <div className="md:hidden border-t border-gray-200">
                    <div className="px-2 pt-2 pb-3 space-y-1">
                        {navigation.map((item) => (
                            <Link
                                key={item.name}
                                href={item.href}
                                onClick={() => setMobileMenuOpen(false)}
                                className={`block px-3 py-2 rounded-md text-base font-medium ${pathname === item.href
                                    ? 'text-emerald-600 bg-emerald-50'
                                    : 'text-gray-700 hover:text-emerald-600 hover:bg-gray-50'
                                    }`}
                            >
                                {item.name}
                            </Link>
                        ))}

                        <Link
                            href="/solicitar-tienda"
                            onClick={() => setMobileMenuOpen(false)}
                            className="block px-3 py-2 rounded-md text-base font-medium bg-emerald-600 text-white hover:bg-emerald-700"
                        >
                            Solicitar Tienda
                        </Link>

                        {/* Mobile Auth Buttons */}
                        {!loading && (
                            user ? (
                                <div className="px-3 py-3 border-t border-gray-200 mt-2">
                                    <p className="text-sm text-gray-600 mb-2">
                                        Hola, <span className="font-semibold text-gray-900">{user.name}</span>
                                    </p>
                                    <button
                                        onClick={() => {
                                            logout();
                                            setMobileMenuOpen(false);
                                        }}
                                        className="w-full px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium text-left"
                                    >
                                        Cerrar Sesión
                                    </button>
                                </div>
                            ) : (
                                <div className="px-3 py-3 border-t border-gray-200 mt-2 space-y-2">
                                    <Link
                                        href="/login"
                                        className="block w-full px-4 py-2 text-center text-emerald-600 border border-emerald-600 rounded-lg hover:bg-emerald-50 transition-colors font-medium"
                                        onClick={() => setMobileMenuOpen(false)}
                                    >
                                        Iniciar Sesión
                                    </Link>
                                    <Link
                                        href="/register"
                                        className="block w-full px-4 py-2 text-center bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium"
                                        onClick={() => setMobileMenuOpen(false)}
                                    >
                                        Registrarse
                                    </Link>
                                </div>
                            )
                        )}
                    </div>
                </div>
            )}
        </nav>
    );
}
