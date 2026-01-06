'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { useTheme } from '@/lib/theme';
import { databases, DATABASE_ID, COLLECTION_IDS } from '@/lib/appwrite';
import { Menu, X, ChevronDown, ChevronRight, Moon, Sun, Heart, ShoppingBag, Briefcase, Users, Gamepad2 } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { getCategories, getSubcategoriesByCategory } from '@/lib/api';
import type { Category, Subcategory } from '@/lib/types';

export default function Navbar() {
    const pathname = usePathname();
    const { user, loading, logout } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [categories, setCategories] = useState<Category[]>([]);
    const [subcategories, setSubcategories] = useState<Record<string, Subcategory[]>>({});
    const [userRole, setUserRole] = useState<string | null>(null);

    // Dropdown states
    const [openDropdown, setOpenDropdown] = useState<string | null>(null);
    const [mobileOpenDropdown, setMobileOpenDropdown] = useState<string | null>(null);
    const closeTimeoutRef = useRef<NodeJS.Timeout | null>(null);

    // Load categories and subcategories
    useEffect(() => {
        async function loadCatalogData() {
            try {
                const cats = await getCategories();
                setCategories(cats);
                const subsData: Record<string, Subcategory[]> = {};
                await Promise.all(
                    cats.map(async (cat) => {
                        const subs = await getSubcategoriesByCategory(cat.$id);
                        subsData[cat.$id] = subs;
                    })
                );
                setSubcategories(subsData);
            } catch (error) {
                console.error('Error loading catalog data:', error);
            }
        }
        loadCatalogData();
    }, []);

    // Load user role
    useEffect(() => {
        async function loadUserRole() {
            if (user) {
                try {
                    const profile = await databases.getDocument(DATABASE_ID, COLLECTION_IDS.USERS, user.$id);
                    setUserRole(profile.role);
                } catch (error) {
                    console.error('Error loading user role:', error);
                    setUserRole(null);
                }
            } else {
                setUserRole(null);
            }
        }
        loadUserRole();
    }, [user]);

    const handleMouseEnter = (dropdown: string) => {
        if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
        setOpenDropdown(dropdown);
    };

    const handleMouseLeave = () => {
        closeTimeoutRef.current = setTimeout(() => setOpenDropdown(null), 200);
    };

    return (
        <nav className="bg-white shadow-md sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16">
                    {/* Logo */}
                    <div className="flex items-center">
                        <Link href="/" className="flex items-center space-x-2">
                            <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-lg flex items-center justify-center">
                                <span className="text-white font-bold text-xl">N</span>
                            </div>
                            <span className="font-bold text-xl text-gray-900">Novaterra</span>
                        </Link>
                    </div>

                    {/* Desktop Navigation */}
                    <div className="hidden lg:flex lg:items-center lg:space-x-1">
                        <Link href="/" className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${pathname === '/' ? 'text-emerald-600 bg-emerald-50' : 'text-gray-700 hover:text-emerald-600 hover:bg-gray-50'}`}>
                            Inicio
                        </Link>

                        {/* 📦 Marketplace Dropdown */}
                        <div className="relative" onMouseEnter={() => handleMouseEnter('marketplace')} onMouseLeave={handleMouseLeave}>
                            <button className="flex items-center gap-1 px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:text-emerald-600 hover:bg-gray-50 transition-colors">
                                <ShoppingBag size={16} />
                                Marketplace
                                <ChevronDown size={16} className={`transition-transform ${openDropdown === 'marketplace' ? 'rotate-180' : ''}`} />
                            </button>
                            {openDropdown === 'marketplace' && (
                                <div className="absolute left-0 mt-1 w-56 bg-white rounded-lg shadow-xl border border-gray-100 py-2">
                                    {/* Catálogo with submenu */}
                                    <div
                                        className="relative group"
                                        onMouseEnter={() => setOpenDropdown('marketplace')}
                                    >
                                        <div className="flex items-center justify-between px-4 py-2 text-sm text-gray-700 hover:bg-emerald-50 hover:text-emerald-600 transition-colors cursor-pointer">
                                            <span>🏪 Catálogo de Negocios</span>
                                            <ChevronRight size={16} />
                                        </div>

                                        {/* Submenu with categories */}
                                        <div className="invisible group-hover:visible absolute left-full top-0 ml-1 w-72 bg-white rounded-lg shadow-xl border border-gray-100 py-2 max-h-96 overflow-y-auto">
                                            <Link href="/catalogo" className="block px-4 py-2 text-sm font-bold text-emerald-700 hover:bg-emerald-50 border-b border-gray-100">
                                                Ver Todas las Categorías
                                            </Link>

                                            {categories.length > 0 && (
                                                <div className="py-2">
                                                    {categories.map((category) => (
                                                        <div key={category.$id} className="border-b border-gray-50 last:border-0">
                                                            <Link
                                                                href={`/catalogo?category=${category.$id}`}
                                                                className="block px-4 py-2 text-sm font-semibold text-gray-900 hover:bg-emerald-50 hover:text-emerald-600"
                                                            >
                                                                {category.icon} {category.name}
                                                            </Link>
                                                            {subcategories[category.$id]?.length > 0 && (
                                                                <div className="pl-6 pb-1">
                                                                    {subcategories[category.$id].map((sub) => (
                                                                        <Link
                                                                            key={sub.$id}
                                                                            href={`/catalogo?category=${category.$id}&subcategory=${sub.$id}`}
                                                                            className="block px-3 py-1 text-xs text-gray-600 hover:text-emerald-600 hover:bg-emerald-50 rounded"
                                                                        >
                                                                            • {sub.name}
                                                                        </Link>
                                                                    ))}
                                                                </div>
                                                            )}
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Direct links */}
                                    <Link href="/anuncios" className="block px-4 py-2 text-sm text-gray-700 hover:bg-emerald-50 hover:text-emerald-600 transition-colors">
                                        📢 Publicidad
                                    </Link>
                                    <Link href="/clasificados" className="block px-4 py-2 text-sm text-gray-700 hover:bg-emerald-50 hover:text-emerald-600 transition-colors">
                                        🛒 Clasificados
                                    </Link>
                                </div>
                            )}
                        </div>

                        {/* 💼 Servicios Dropdown */}
                        <div className="relative" onMouseEnter={() => handleMouseEnter('servicios')} onMouseLeave={handleMouseLeave}>
                            <button className="flex items-center gap-1 px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:text-emerald-600 hover:bg-gray-50 transition-colors">
                                <Briefcase size={16} />
                                Servicios
                                <ChevronDown size={16} className={`transition-transform ${openDropdown === 'servicios' ? 'rotate-180' : ''}`} />
                            </button>
                            {openDropdown === 'servicios' && (
                                <div className="absolute left-0 mt-1 w-56 bg-white rounded-lg shadow-xl border border-gray-100 py-2">
                                    <Link href="/empleos" className="block px-4 py-2 text-sm text-gray-700 hover:bg-emerald-50 hover:text-emerald-600 transition-colors">
                                        💼 Empleos
                                    </Link>
                                    <Link href="/arriendos" className="block px-4 py-2 text-sm text-gray-700 hover:bg-emerald-50 hover:text-emerald-600 transition-colors">
                                        🏠 Arriendos
                                    </Link>
                                    <Link href="/carro-compartido" className="block px-4 py-2 text-sm text-gray-700 hover:bg-emerald-50 hover:text-emerald-600 transition-colors">
                                        🚗 Carro Compartido
                                    </Link>
                                    <Link href="/horarios-buses" className="block px-4 py-2 text-sm text-gray-700 hover:bg-emerald-50 hover:text-emerald-600 transition-colors">
                                        🚌 Horarios Buses
                                    </Link>
                                </div>
                            )}
                        </div>

                        {/* ⚽ Deportes Dropdown */}
                        <div className="relative" onMouseEnter={() => handleMouseEnter('deportes')} onMouseLeave={handleMouseLeave}>
                            <button className="flex items-center gap-1 px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:text-emerald-600 hover:bg-gray-50 transition-colors">
                                ⚽ Deportes
                                <ChevronDown size={16} className={`transition-transform ${openDropdown === 'deportes' ? 'rotate-180' : ''}`} />
                            </button>
                            {openDropdown === 'deportes' && (
                                <div className="absolute left-0 mt-1 w-56 bg-white rounded-lg shadow-xl border border-gray-100 py-2">
                                    <Link href="/futbol" className="block px-4 py-2 text-sm text-gray-700 hover:bg-emerald-50 hover:text-emerald-600 transition-colors">
                                        ⚽ Fútbol
                                    </Link>
                                    <Link href="/baloncesto" className="block px-4 py-2 text-sm text-gray-700 hover:bg-emerald-50 hover:text-emerald-600 transition-colors">
                                        🏀 Baloncesto
                                    </Link>
                                    <Link href="/tennis" className="block px-4 py-2 text-sm text-gray-700 hover:bg-emerald-50 hover:text-emerald-600 transition-colors">
                                        🎾 Tennis
                                    </Link>
                                    <Link href="/voleibol" className="block px-4 py-2 text-sm text-gray-700 hover:bg-emerald-50 hover:text-emerald-600 transition-colors">
                                        🏐 Voleibol
                                    </Link>
                                    <Link href="/running" className="block px-4 py-2 text-sm text-gray-700 hover:bg-emerald-50 hover:text-emerald-600 transition-colors">
                                        🏃 Running
                                    </Link>
                                    <Link href="/ciclismo" className="block px-4 py-2 text-sm text-gray-700 hover:bg-emerald-50 hover:text-emerald-600 transition-colors">
                                        🚴 Ciclismo
                                    </Link>
                                    <Link href="/disc-golf" className="block px-4 py-2 text-sm text-gray-700 hover:bg-emerald-50 hover:text-emerald-600 transition-colors">
                                        🥏 Disc Golf
                                    </Link>
                                    <Link href="/squash" className="block px-4 py-2 text-sm text-gray-700 hover:bg-emerald-50 hover:text-emerald-600 transition-colors">
                                        🎯 Squash
                                    </Link>
                                    <Link href="/roller" className="block px-4 py-2 text-sm text-gray-700 hover:bg-emerald-50 hover:text-emerald-600 transition-colors">
                                        🛼 Roller
                                    </Link>
                                </div>
                            )}
                        </div>

                        {/* 🎮 Comunidad Dropdown */}
                        <div className="relative" onMouseEnter={() => handleMouseEnter('comunidad')} onMouseLeave={handleMouseLeave}>
                            <button className="flex items-center gap-1 px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:text-emerald-600 hover:bg-gray-50 transition-colors">
                                <Users size={16} />
                                Comunidad
                                <ChevronDown size={16} className={`transition-transform ${openDropdown === 'comunidad' ? 'rotate-180' : ''}`} />
                            </button>
                            {openDropdown === 'comunidad' && (
                                <div className="absolute left-0 mt-1 w-56 bg-white rounded-lg shadow-xl border border-gray-100 py-2">
                                    <Link href="/eventos" className="block px-4 py-2 text-sm text-gray-700 hover:bg-emerald-50 hover:text-emerald-600 transition-colors">
                                        🎉 Eventos
                                    </Link>
                                    <Link href="/noticias" className="block px-4 py-2 text-sm text-gray-700 hover:bg-emerald-50 hover:text-emerald-600 transition-colors">
                                        📰 Noticias
                                    </Link>
                                    <Link href="/adulto-mayor" className="block px-4 py-2 text-sm text-gray-700 hover:bg-emerald-50 hover:text-emerald-600 transition-colors">
                                        👴 Adulto Mayor
                                    </Link>
                                    <Link href="/mascotas" className="block px-4 py-2 text-sm text-gray-700 hover:bg-emerald-50 hover:text-emerald-600 transition-colors">
                                        🐾 Mascotas
                                    </Link>
                                    <Link href="/mamas" className="block px-4 py-2 text-sm text-gray-700 hover:bg-emerald-50 hover:text-emerald-600 transition-colors">
                                        💕 Mamás
                                    </Link>
                                    <Link href="/gamer-zone" className="block px-4 py-2 text-sm text-gray-700 hover:bg-emerald-50 hover:text-emerald-600 transition-colors">
                                        🎮 Gamer Zone
                                    </Link>
                                </div>
                            )}
                        </div>

                        {/* Solicitar Tienda */}
                        <Link href="/solicitar-tienda" className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium text-sm">
                            Solicitar Tienda
                        </Link>

                        {/* Auth Section */}
                        {!loading && (
                            user ? (
                                <div className="flex items-center gap-2 ml-2">
                                    {/* Admin/Role Links */}
                                    {userRole === 'admin' && (
                                        <Link href="/admin" className="px-3 py-2 text-sm text-gray-700 hover:text-emerald-600 font-medium">
                                            Admin
                                        </Link>
                                    )}
                                    {userRole === 'senior_coordinator' && (
                                        <Link href="/admin" className="px-3 py-2 text-sm text-gray-700 hover:text-emerald-600 font-medium">
                                            Coordinador
                                        </Link>
                                    )}
                                    {userRole === 'entrepreneur' && (
                                        <Link href="/mi-negocio" className="px-3 py-2 text-sm text-gray-700 hover:text-emerald-600 font-medium">
                                            Mi Negocio
                                        </Link>
                                    )}

                                    {/* Favoritos */}
                                    <Link href="/favoritos" className={`flex items-center gap-1 px-3 py-2 rounded-md text-sm font-medium transition-colors ${pathname === '/favoritos' ? 'text-red-500 bg-red-50' : 'text-gray-700 hover:text-red-500'}`}>
                                        <Heart size={16} className={pathname === '/favoritos' ? 'fill-red-500' : ''} />
                                    </Link>

                                    {/* Theme Toggle */}
                                    <button onClick={toggleTheme} className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 transition-colors" aria-label="Toggle dark mode">
                                        {theme === 'dark' ? <Sun className="text-yellow-500" size={18} /> : <Moon className="text-gray-700" size={18} />}
                                    </button>

                                    {/* User Menu */}
                                    <button onClick={logout} className="px-4 py-2 text-sm text-gray-700 hover:text-red-600 font-medium">
                                        Salir
                                    </button>
                                </div>
                            ) : (
                                <div className="flex items-center gap-2 ml-2">
                                    <Link href="/login" className="px-4 py-2 text-sm text-gray-700 hover:text-emerald-600 font-medium">
                                        Iniciar Sesión
                                    </Link>
                                    <Link href="/register" className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium text-sm">
                                        Registrarse
                                    </Link>
                                </div>
                            )
                        )}
                    </div>

                    {/* Mobile menu button */}
                    <div className="lg:hidden flex items-center gap-2">
                        {user && (
                            <Link href="/favoritos" className="p-2">
                                <Heart size={20} className={pathname === '/favoritos' ? 'fill-red-500 text-red-500' : 'text-gray-700'} />
                            </Link>
                        )}
                        <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="p-2 rounded-md text-gray-700 hover:bg-gray-100">
                            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Menu */}
            {mobileMenuOpen && (
                <div className="lg:hidden bg-white border-t border-gray-200 shadow-lg max-h-[calc(100vh-4rem)] overflow-y-auto">
                    <div className="px-4 py-4 space-y-2">
                        <Link href="/" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-3 rounded-lg text-gray-700 hover:bg-emerald-50 font-medium">
                            Inicio
                        </Link>

                        {/* Marketplace Mobile */}
                        <div>
                            <button onClick={() => setMobileOpenDropdown(mobileOpenDropdown === 'marketplace' ? null : 'marketplace')}
                                className="w-full flex items-center justify-between px-4 py-3 rounded-lg text-gray-700 hover:bg-emerald-50 font-medium">
                                <span className="flex items-center gap-2"><ShoppingBag size={18} /> Marketplace</span>
                                <ChevronDown size={18} className={`transition-transform ${mobileOpenDropdown === 'marketplace' ? 'rotate-180' : ''}`} />
                            </button>
                            {mobileOpenDropdown === 'marketplace' && (
                                <div className="ml-4 mt-1 space-y-1">
                                    <Link href="/catalogo" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-2 text-sm text-gray-600 hover:text-emerald-600">🏪 Catálogo</Link>
                                    <Link href="/anuncios" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-2 text-sm text-gray-600 hover:text-emerald-600">📢 Publicidad</Link>
                                    <Link href="/clasificados" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-2 text-sm text-gray-600 hover:text-emerald-600">🛒 Clasificados</Link>
                                </div>
                            )}
                        </div>

                        {/* Servicios Mobile */}
                        <div>
                            <button onClick={() => setMobileOpenDropdown(mobileOpenDropdown === 'servicios' ? null : 'servicios')}
                                className="w-full flex items-center justify-between px-4 py-3 rounded-lg text-gray-700 hover:bg-emerald-50 font-medium">
                                <span className="flex items-center gap-2"><Briefcase size={18} /> Servicios</span>
                                <ChevronDown size={18} className={`transition-transform ${mobileOpenDropdown === 'servicios' ? 'rotate-180' : ''}`} />
                            </button>
                            {mobileOpenDropdown === 'servicios' && (
                                <div className="ml-4 mt-1 space-y-1">
                                    <Link href="/empleos" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-2 text-sm text-gray-600 hover:text-emerald-600">💼 Empleos</Link>
                                    <Link href="/arriendos" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-2 text-sm text-gray-600 hover:text-emerald-600">🏠 Arriendos</Link>
                                    <Link href="/carro-compartido" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-2 text-sm text-gray-600 hover:text-emerald-600">🚗 Carro Compartido</Link>
                                    <Link href="/horarios-buses" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-2 text-sm text-gray-600 hover:text-emerald-600">🚌 Horarios Buses</Link>
                                </div>
                            )}
                        </div>

                        {/* Deportes Mobile */}
                        <div>
                            <button onClick={() => setMobileOpenDropdown(mobileOpenDropdown === 'deportes' ? null : 'deportes')}
                                className="w-full flex items-center justify-between px-4 py-3 rounded-lg text-gray-700 hover:bg-emerald-50 font-medium">
                                <span>⚽ Deportes</span>
                                <ChevronDown size={18} className={`transition-transform ${mobileOpenDropdown === 'deportes' ? 'rotate-180' : ''}`} />
                            </button>
                            {mobileOpenDropdown === 'deportes' && (
                                <div className="ml-4 mt-1 space-y-1">
                                    <Link href="/futbol" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-2 text-sm text-gray-600 hover:text-emerald-600">⚽ Fútbol</Link>
                                    <Link href="/baloncesto" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-2 text-sm text-gray-600 hover:text-emerald-600">🏀 Baloncesto</Link>
                                    <Link href="/tennis" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-2 text-sm text-gray-600 hover:text-emerald-600">🎾 Tennis</Link>
                                    <Link href="/voleibol" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-2 text-sm text-gray-600 hover:text-emerald-600">🏐 Voleibol</Link>
                                    <Link href="/running" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-2 text-sm text-gray-600 hover:text-emerald-600">🏃 Running</Link>
                                    <Link href="/ciclismo" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-2 text-sm text-gray-600 hover:text-emerald-600">🚴 Ciclismo</Link>
                                    <Link href="/disc-golf" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-2 text-sm text-gray-600 hover:text-emerald-600">🥏 Disc Golf</Link>
                                    <Link href="/squash" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-2 text-sm text-gray-600 hover:text-emerald-600">🎯 Squash</Link>
                                    <Link href="/roller" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-2 text-sm text-gray-600 hover:text-emerald-600">🛼 Roller</Link>
                                </div>
                            )}
                        </div>

                        {/* Comunidad Mobile */}
                        <div>
                            <button onClick={() => setMobileOpenDropdown(mobileOpenDropdown === 'comunidad' ? null : 'comunidad')}
                                className="w-full flex items-center justify-between px-4 py-3 rounded-lg text-gray-700 hover:bg-emerald-50 font-medium">
                                <span className="flex items-center gap-2"><Users size={18} /> Comunidad</span>
                                <ChevronDown size={18} className={`transition-transform ${mobileOpenDropdown === 'comunidad' ? 'rotate-180' : ''}`} />
                            </button>
                            {mobileOpenDropdown === 'comunidad' && (
                                <div className="ml-4 mt-1 space-y-1">
                                    <Link href="/eventos" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-2 text-sm text-gray-600 hover:text-emerald-600">🎉 Eventos</Link>
                                    <Link href="/noticias" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-2 text-sm text-gray-600 hover:text-emerald-600">📰 Noticias</Link>
                                    <Link href="/adulto-mayor" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-2 text-sm text-gray-600 hover:text-emerald-600">👴 Adulto Mayor</Link>
                                    <Link href="/mascotas" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-2 text-sm text-gray-600 hover:text-emerald-600">🐾 Mascotas</Link>
                                    <Link href="/mamas" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-2 text-sm text-gray-600 hover:text-emerald-600">💕 Mamás</Link>
                                    <Link href="/gamer-zone" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-2 text-sm text-gray-600 hover:text-emerald-600">🎮 Gamer Zone</Link>
                                </div>
                            )}
                        </div>

                        <Link href="/solicitar-tienda" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-3 bg-emerald-600 text-white rounded-lg text-center font-medium">
                            Solicitar Tienda
                        </Link>

                        {!loading && (
                            user ? (
                                <div className="pt-4 border-t border-gray-200 space-y-2">
                                    {userRole === 'admin' && (
                                        <Link href="/admin" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-2 text-gray-700 hover:text-emerald-600 font-medium">
                                            Admin
                                        </Link>
                                    )}
                                    {userRole === 'senior_coordinator' && (
                                        <Link href="/admin" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-2 text-gray-700 hover:text-emerald-600 font-medium">
                                            Coordinador
                                        </Link>
                                    )}
                                    {userRole === 'entrepreneur' && (
                                        <Link href="/mi-negocio" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-2 text-gray-700 hover:text-emerald-600 font-medium">
                                            Mi Negocio
                                        </Link>
                                    )}
                                    <Link href="/favoritos" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-2 text-red-500 font-medium">
                                        ❤️ Favoritos
                                    </Link>
                                    <button onClick={() => { logout(); setMobileMenuOpen(false); }} className="w-full text-left px-4 py-2 text-red-600 font-medium">
                                        Salir
                                    </button>
                                </div>
                            ) : (
                                <div className="pt-4 border-t border-gray-200 space-y-2">
                                    <Link href="/login" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-3 text-center text-gray-700 hover:bg-gray-100 rounded-lg font-medium">
                                        Iniciar Sesión
                                    </Link>
                                    <Link href="/register" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-3 bg-emerald-600 text-white rounded-lg text-center font-medium">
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
