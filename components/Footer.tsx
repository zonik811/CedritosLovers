import Link from 'next/link';
import { Facebook, Instagram, Twitter, Mail, Phone, MapPin } from 'lucide-react';

export default function Footer() {
    const currentYear = new Date().getFullYear();

    return (
        <footer className="bg-gray-900 text-gray-300">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {/* About Section */}
                    <div>
                        <h3 className="text-white font-bold text-lg mb-4">Novaterra Catalog</h3>
                        <p className="text-sm mb-4">
                            Conectando a la comunidad Novaterra con emprendedores locales.
                            Apoyamos el comercio local y facilitamos el acceso a servicios de calidad.
                        </p>
                        <div className="flex space-x-4">
                            <a href="#" className="hover:text-emerald-400 transition-colors">
                                <Facebook size={20} />
                            </a>
                            <a href="#" className="hover:text-emerald-400 transition-colors">
                                <Instagram size={20} />
                            </a>
                            <a href="#" className="hover:text-emerald-400 transition-colors">
                                <Twitter size={20} />
                            </a>
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div>
                        <h3 className="text-white font-bold text-lg mb-4">Enlaces Rápidos</h3>
                        <ul className="space-y-2 text-sm">
                            <li>
                                <Link href="/catalogo" className="hover:text-emerald-400 transition-colors">
                                    Ver Catálogo
                                </Link>
                            </li>
                            <li>
                                <Link href="/solicitar-tienda" className="hover:text-emerald-400 transition-colors">
                                    Registrar mi Negocio
                                </Link>
                            </li>
                            <li>
                                <Link href="/noticias" className="hover:text-emerald-400 transition-colors">
                                    Noticias
                                </Link>
                            </li>
                            <li>
                                <Link href="/eventos" className="hover:text-emerald-400 transition-colors">
                                    Eventos
                                </Link>
                            </li>
                            <li>
                                <Link href="/rutas-bus" className="hover:text-emerald-400 transition-colors">
                                    Rutas de Bus
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Contact Info */}
                    <div>
                        <h3 className="text-white font-bold text-lg mb-4">Contacto</h3>
                        <ul className="space-y-3 text-sm">
                            <li className="flex items-start space-x-2">
                                <MapPin size={18} className="mt-0.5 flex-shrink-0" />
                                <span>Ciudadela Novaterra<br />Mosquera, Colombia</span>
                            </li>
                            <li className="flex items-center space-x-2">
                                <Mail size={18} className="flex-shrink-0" />
                                <a href="mailto:contacto@altioragroup.com" className="hover:text-emerald-400 transition-colors">
                                    contacto@altioragroup.com
                                </a>
                            </li>
                            <li className="flex items-center space-x-2">
                                <Phone size={18} className="flex-shrink-0" />
                                <a href="tel:+573223238781" className="hover:text-emerald-400 transition-colors">
                                    +57 322 323 8781
                                </a>
                            </li>
                        </ul>
                    </div>
                </div>

                <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm">
                    <p>&copy; {currentYear} Novaterra Catalog. Todos los derechos reservados.</p>
                    <p className="mt-2 text-gray-500">
                        Desarrollado por{' '}
                        <a
                            href="https://tech.altioragroup.com"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-emerald-400 hover:text-emerald-300 transition-colors"
                        >
                            Tech.altioragroup.com
                        </a>
                    </p>
                </div>
            </div>
        </footer>
    );
}
