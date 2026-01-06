'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { useTheme } from '@/lib/theme';
import { databases, DATABASE_ID, COLLECTION_IDS } from '@/lib/appwrite';
import { Menu, X, ChevronDown, ChevronRight, Moon, Sun, Heart } from 'lucide-react';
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
    const [showCatalogDropdown, setShowCatalogDropdown] = useState(false);
    const [mobileCatalogExpanded, setMobileCatalogExpanded] = useState(false);
    const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);
    const [userRole, setUserRole] = useState<string | null>(null);
    const closeTimeoutRef = useRef<NodeJS.Timeout | null>(null);

    // Load categories and subcategories
    useEffect(() => {
        async function loadCatalogData() {
            try {
                const cats = await getCategories();
                setCategories(cats);

                // Load subcategories for all categories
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
                    const profile = await databases.getDocument(
                        DATABASE_ID,
                        COLLECTION_IDS.USERS,
                        user.$id
                    );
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

                        {/* Catálogo Dropdown */}
                        <div
                            className="relative"
                            onMouseEnter={() => {
                                // Clear any pending close timeout
                                if (closeTimeoutRef.current) {
                                    clearTimeout(closeTimeoutRef.current);
                                }
                                setShowCatalogDropdown(true);
                            }}
                            onMouseLeave={() => {
                                // Add delay before closing to allow mouse to reach menu
                                closeTimeoutRef.current = setTimeout(() => {
                                    setShowCatalogDropdown(false);
                                    setHoveredCategory(null);
                                }, 200);
                            }}
                        >
                            <button
                                className={`flex items-center gap-1 px-3 py-2 rounded-md text-sm font-medium transition-colors ${pathname.startsWith('/catalogo')
                                    ? 'text-emerald-600 dark:text-emerald-400'
                                    : 'text-gray-700 dark:text-gray-300 hover:text-emerald-600 dark:hover:text-emerald-400'
                                    }`}
                            >
                                Catálogo
                                <ChevronDown size={16} />
                            </button>

                            {/* Dropdown Menu */}
                            {showCatalogDropdown && (
                                <div
                                    className="absolute left-0 mt-1 w-64 bg-white dark:bg-gray-900 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 py-2"
                                    onMouseEnter={() => {
                                        // Clear timeout when mouse enters dropdown
                                        if (closeTimeoutRef.current) {
                                            clearTimeout(closeTimeoutRef.current);
                                        }
                                        setShowCatalogDropdown(true);
                                    }}
                                >
                                    <Link
                                        href="/catalogo"
                                        className="block px-4 py-2 text-sm font-semibold text-emerald-600 hover:bg-emerald-50"
                                    >
                                        📂 Ver Todo el Catálogo
                                    </Link>
                                    <div className="border-t border-gray-200 my-2"></div>
                                    {categories.map((category) => (
                                        <div
                                            key={category.$id}
                                            className="relative"
                                            onMouseEnter={() => setHoveredCategory(category.$id)}
                                        >
                                            <Link
                                                href={`/catalogo/${category.slug}`}
                                                className="flex items-center justify-between px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                                            >
                                                <span>
                                                    {category.icon} {category.name}
                                                </span>
                                                {subcategories[category.$id]?.length > 0 && (
                                                    <ChevronRight size={16} />
                                                )}
                                            </Link>

                                            {/* Subcategories Submenu */}
                                            {hoveredCategory === category.$id && subcategories[category.$id]?.length > 0 && (
                                                <div className="absolute left-full top-0 ml-1 w-56 bg-white rounded-lg shadow-xl border border-gray-200 py-2">
                                                    {subcategories[category.$id].map((sub) => (
                                                        <Link
                                                            key={sub.$id}
                                                            href={`/catalogo/${category.slug}/${sub.slug}`}
                                                            className="block px-4 py-2 text-sm text-gray-700 hover:bg-emerald-50"
                                                        >
                                                            {sub.icon} {sub.name}
                                                        </Link>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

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
                            href="/adulto-mayor"
                            className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${pathname === '/adulto-mayor'
                                ? 'text-emerald-600 bg-emerald-50'
                                : 'text-gray-700 hover:text-emerald-600 hover:bg-gray-50'
                                }`}
                        >
                            Adulto Mayor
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
                                    {userRole === 'admin' && (
                                        <Link
                                            href="/admin"
                                            className="px-4 py-2 text-gray-700 hover:text-emerald-600 font-medium transition-colors"
                                        >
                                            Admin
                                        </Link>
                                    )}
                                    {userRole === 'senior_coordinator' && (
                                        <Link
                                            href="/admin"
                                            className="px-4 py-2 text-gray-700 hover:text-emerald-600 font-medium transition-colors"
                                        >
                                            Coordinador
                                        </Link>
                                    )}
                                    {userRole === 'entrepreneur' && (
                                        <Link
                                            href="/mi-negocio"
                                            className="px-4 py-2 text-gray-700 hover:text-emerald-600 font-medium transition-colors"
                                        >
                                            Mi Negocio
                                        </Link>
                                    )}
                                    <Link
                                        href="/arriendos"
                                        className={`px-4 py-2 font-medium transition-colors ${pathname === '/arriendos'
                                            ? 'text-blue-600'
                                            : 'text-gray-700 hover:text-blue-600'
                                            }`}
                                    >
                                        🏠 Arriendos
                                    </Link>
                                    <Link
                                        href="/clasificados"
                                        className={`px-4 py-2 font-medium transition-colors ${pathname === '/clasificados'
                                            ? 'text-purple-600'
                                            : 'text-gray-700 hover:text-purple-600'
                                            }`}
                                    >
                                        🛒 Clasificados
                                    </Link>
                                    <Link
                                        href="/favoritos"
                                        className={`flex items-center gap-1 px-3 py-2 rounded-md text-sm font-medium transition-colors ${pathname === '/favoritos'
                                            ? 'text-red-500 bg-red-50'
                                            : 'text-gray-700 hover:text-red-500'
                                            }`}
                                    >
                                        <Heart size={16} className={pathname === '/favoritos' ? 'fill-red-500' : ''} />
                                        Favoritos
                                    </Link>
                                    <Link
                                        href="/empleos"
                                        className={`px-4 py-2 font-medium transition-colors ${pathname === '/empleos'
                                            ? 'text-teal-600'
                                            : 'text-gray-700 hover:text-teal-600'
                                            }`}
                                    >
                                        💼 Empleos
                                    </Link>
                                    <span className="text-sm text-gray-700 dark:text-gray-300">
                                        Hola, <span className="font-semibold">{user.name}</span>
                                    </span>
                                    <button
                                        onClick={toggleTheme}
                                        className="p-2 rounded-lg bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                                        aria-label="Toggle dark mode"
                                    >
                                        {theme === 'dark' ? (
                                            <Sun className="text-yellow-500" size={20} />
                                        ) : (
                                            <Moon className="text-gray-700" size={20} />
                                        )}
                                    </button>
                                    <button
                                        onClick={logout}
                                        className="px-4 py-2 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors font-medium"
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
                        <Link
                            href="/"
                            onClick={() => setMobileMenuOpen(false)}
                            className={`block px-3 py-2 rounded-md text-base font-medium ${pathname === '/'
                                ? 'text-emerald-600 bg-emerald-50'
                                : 'text-gray-700 hover:text-emerald-600 hover:bg-gray-50'
                                }`}
                        >
                            Inicio
                        </Link>

                        {/* Mobile Catálogo Accordion */}
                        <div>
                            <button
                                onClick={() => setMobileCatalogExpanded(!mobileCatalogExpanded)}
                                className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-base font-medium ${pathname.startsWith('/catalogo')
                                    ? 'text-emerald-600 bg-emerald-50'
                                    : 'text-gray-700 hover:text-emerald-600 hover:bg-gray-50'
                                    }`}
                            >
                                Catálogo
                                <ChevronDown
                                    size={16}
                                    className={`transform transition-transform ${mobileCatalogExpanded ? 'rotate-180' : ''
                                        }`}
                                />
                            </button>

                            {mobileCatalogExpanded && (
                                <div className="pl-4 mt-2 space-y-1">
                                    <Link
                                        href="/catalogo"
                                        onClick={() => setMobileMenuOpen(false)}
                                        className="block px-3 py-2 text-sm font-semibold text-emerald-600 hover:bg-emerald-50 rounded-md"
                                    >
                                        📂 Ver Todo
                                    </Link>
                                    {categories.map((category) => (
                                        <div key={category.$id} className="space-y-1">
                                            <Link
                                                href={`/catalogo/${category.slug}`}
                                                onClick={() => setMobileMenuOpen(false)}
                                                className="block px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-md"
                                            >
                                                {category.icon} {category.name}
                                            </Link>
                                            {subcategories[category.$id]?.map((sub) => (
                                                <Link
                                                    key={sub.$id}
                                                    href={`/catalogo/${category.slug}/${sub.slug}`}
                                                    onClick={() => setMobileMenuOpen(false)}
                                                    className="block pl-8 pr-3 py-1.5 text-sm text-gray-600 hover:bg-gray-50 rounded-md"
                                                >
                                                    {sub.icon} {sub.name}
                                                </Link>
                                            ))}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <Link
                            href="/noticias"
                            onClick={() => setMobileMenuOpen(false)}
                            className={`block px-3 py-2 rounded-md text-base font-medium ${pathname === '/noticias'
                                ? 'text-emerald-600 bg-emerald-50'
                                : 'text-gray-700 hover:text-emerald-600 hover:bg-gray-50'
                                }`}
                        >
                            Noticias
                        </Link>
                        <Link
                            href="/eventos"
                            onClick={() => setMobileMenuOpen(false)}
                            className={`block px-3 py-2 rounded-md text-base font-medium ${pathname === '/eventos'
                                ? 'text-emerald-600 bg-emerald-50'
                                : 'text-gray-700 hover:text-emerald-600 hover:bg-gray-50'
                                }`}
                        >
                            Eventos
                        </Link>
                        <Link
                            href="/adulto-mayor"
                            onClick={() => setMobileMenuOpen(false)}
                            className={`block px-3 py-2 rounded-md text-base font-medium ${pathname === '/adulto-mayor'
                                ? 'text-emerald-600 bg-emerald-50'
                                : 'text-gray-700 hover:text-emerald-600 hover:bg-gray-50'
                                }`}
                        >
                            Adulto Mayor
                        </Link>
                        <Link
                            href="/horarios-buses"
                            onClick={() => setMobileMenuOpen(false)}
                            className={`block px-3 py-2 rounded-md text-base font-medium ${pathname === '/horarios-buses'
                                ? 'text-emerald-600 bg-emerald-50'
                                : 'text-gray-700 hover:text-emerald-600 hover:bg-gray-50'
                                }`}
                        >
                            Horarios de Buses
                        </Link>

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
                                <div className="px-3 py-3 border-t border-gray-200 mt-2 space-y-2">
                                    <p className="text-sm text-gray-600 mb-2">
                                        Hola, <span className="font-semibold text-gray-900">{user.name}</span>
                                    </p>
                                    {userRole === 'admin' && (
                                        <Link
                                            href="/admin"
                                            onClick={() => setMobileMenuOpen(false)}
                                            className="block w-full px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium text-center"
                                        >
                                            Admin
                                        </Link>
                                    )}
                                    {userRole === 'senior_coordinator' && (
                                        <Link
                                            href="/admin"
                                            onClick={() => setMobileMenuOpen(false)}
                                            className="block w-full px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium text-center"
                                        >
                                            Coordinador
                                        </Link>
                                    )}
                                    {userRole === 'entrepreneur' && (
                                        <Link
                                            href="/mi-negocio"
                                            onClick={() => setMobileMenuOpen(false)}
                                            className="block w-full px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium text-center"
                                        >
                                            Mi Negocio
                                        </Link>
                                    )}
                                    <Link
                                        href="/arriendos"
                                        onClick={() => setMobileMenuOpen(false)}
                                        className="flex items-center gap-2 w-full px-4 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors font-medium"
                                    >
                                        🏠 Arriendos
                                    </Link>
                                    <Link
                                        href="/clasificados"
                                        onClick={() => setMobileMenuOpen(false)}
                                        className="flex items-center gap-2 w-full px-4 py-2 bg-purple-50 text-purple-600 rounded-lg hover:bg-purple-100 transition-colors font-medium"
                                    >
                                        🛒 Clasificados
                                    </Link>
                                    <Link
                                        href="/empleos"
                                        onClick={() => setMobileMenuOpen(false)}
                                        className="flex items-center gap-2 w-full px-4 py-2 bg-teal-50 text-teal-600 rounded-lg hover:bg-teal-100 transition-colors font-medium"
                                    >
                                        💼 Empleos
                                    </Link>
                                    <Link
                                        href="/favoritos"
                                        onClick={() => setMobileMenuOpen(false)}
                                        className="flex items-center gap-2 w-full px-4 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors font-medium"
                                    >
                                        <Heart size={16} />
                                        Mis Favoritos
                                    </Link>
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
