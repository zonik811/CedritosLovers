import Link from 'next/link';
import { ArrowRight, Store, Star, TrendingUp, MapPin } from 'lucide-react';
import AdvertisementCarousel from '@/components/AdvertisementCarousel';

export default function HomePage() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-600 text-white" style={{ backgroundImage: 'url(/Novaterra.webp)', backgroundSize: 'cover', backgroundPosition: 'center' }}>
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-900/80 via-teal-900/70 to-cyan-900/80"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-32">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6 animate-fade-in drop-shadow-lg">
              Bienvenido a <span className="text-yellow-300">Novaterra</span>
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-emerald-100 max-w-3xl mx-auto">
              Conecta con emprendedores locales de tu comunidad. Encuentra servicios,
              comidas y productos de calidad cerca de ti.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/catalogo"
                className="inline-flex items-center justify-center px-8 py-4 bg-white text-emerald-600 rounded-lg font-semibold text-lg hover:bg-emerald-50 transition-all transform hover:scale-105 shadow-xl"
              >
                Ver Catálogo
                <ArrowRight className="ml-2" size={20} />
              </Link>
              <Link
                href="/solicitar-tienda"
                className="inline-flex items-center justify-center px-8 py-4 bg-emerald-800 text-white rounded-lg font-semibold text-lg hover:bg-emerald-900 transition-all transform hover:scale-105 shadow-xl border-2 border-emerald-400"
              >
                Registrar mi Negocio
                <Store className="ml-2" size={20} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Advertisement Carousel */}
      <AdvertisementCarousel />

      {/* Features Section */}
      <section className="py-20 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              ¿Por qué elegir Novaterra Catalog?
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-400">
              Una plataforma gratuita diseñada para nuestra comunidad
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white dark:bg-gray-800 p-8 rounded-xl shadow-lg hover:shadow-xl transition-shadow">
              <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mb-6">
                <Store className="text-emerald-600" size={32} />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">
                Emprendedores Locales
              </h3>
              <p className="text-gray-600">
                Apoya a los negocios de tu comunidad. Cada compra fortalece nuestra economía local.
              </p>
            </div>

            <div className="bg-white dark:bg-gray-800 p-8 rounded-xl shadow-lg hover:shadow-xl transition-shadow">
              <div className="w-16 h-16 bg-yellow-100 dark:bg-yellow-900 rounded-full flex items-center justify-center mb-6">
                <Star className="text-yellow-600 dark:text-yellow-400" size={32} />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                Calificaciones Reales
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                Lee opiniones de tus vecinos y comparte tu experiencia para ayudar a otros.
              </p>
            </div>

            <div className="bg-white dark:bg-gray-800 p-8 rounded-xl shadow-lg hover:shadow-xl transition-shadow">
              <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center mb-6">
                <MapPin className="text-blue-600 dark:text-blue-400" size={32} />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                100% Gratuito
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                Sin costos ocultos. Una plataforma creada por y para la comunidad Novaterra.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Preview Section */}
      <section className="py-20 bg-white dark:bg-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Explora por Categorías
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-400">
              Encuentra exactamente lo que necesitas
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { emoji: '🍕', name: 'Comidas', count: '15+ opciones', slug: 'comidas' },
              { emoji: '🔧', name: 'Servicios', count: '20+ opciones', slug: 'servicios' },
              { emoji: '🐕', name: 'Mascotas', count: '10+ opciones', slug: 'mascotas' },
              { emoji: '🛒', name: 'Productos', count: '25+ opciones', slug: 'productos' },
            ].map((category) => (
              <Link
                key={category.slug}
                href={`/catalogo/${category.slug}`}
                className="group bg-gradient-to-br from-gray-50 to-gray-100 p-8 rounded-2xl hover:from-emerald-50 hover:to-teal-50 transition-all transform hover:scale-105 hover:shadow-xl border-2 border-gray-200 hover:border-emerald-300"
              >
                <div className="text-center">
                  <div className="text-6xl mb-4 transform group-hover:scale-110 transition-transform">
                    {category.emoji}
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">
                    {category.name}
                  </h3>
                  <p className="text-sm text-gray-600">{category.count}</p>
                </div>
              </Link>
            ))}
          </div>

          <div className="text-center mt-12">
            <Link
              href="/catalogo"
              className="inline-flex items-center px-8 py-4 bg-emerald-600 text-white rounded-lg font-semibold text-lg hover:bg-emerald-700 transition-colors shadow-lg"
            >
              Ver Todas las Categorías
              <ArrowRight className="ml-2" size={20} />
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-emerald-600 to-teal-600 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <TrendingUp className="mx-auto mb-6" size={64} />
          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            ¿Tienes un negocio?
          </h2>
          <p className="text-xl mb-8 text-emerald-100">
            Únete a nuestra plataforma y conecta con cientos de clientes potenciales
            en la comunidad Novaterra. ¡Es completamente gratis!
          </p>
          <Link
            href="/solicitar-tienda"
            className="inline-flex items-center px-8 py-4 bg-white text-emerald-600 rounded-lg font-semibold text-lg hover:bg-emerald-50 transition-all transform hover:scale-105 shadow-xl"
          >
            Registrar mi Negocio Ahora
            <ArrowRight className="ml-2" size={20} />
          </Link>
        </div>
      </section>

      {/* Quick Links Section */}
      <section className="py-16 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-8 text-center">
            <Link
              href="/noticias"
              className="p-6 bg-white dark:bg-gray-800 rounded-lg shadow hover:shadow-lg transition-shadow">
              <div className="text-4xl mb-3">📰</div>
              <h3 className="font-bold text-lg mb-2 dark:text-white">Noticias</h3>
              <p className="text-gray-600 dark:text-gray-400 text-sm">
                Mantente al día con las novedades de la comunidad
              </p>
            </Link>

            <Link
              href="/eventos"
              className="p-6 bg-white dark:bg-gray-800 rounded-lg shadow hover:shadow-lg transition-shadow">
              <div className="text-4xl mb-3">📅</div>
              <h3 className="font-bold text-lg mb-2 dark:text-white">Eventos</h3>
              <p className="text-gray-600 dark:text-gray-400 text-sm">
                Descubre eventos y actividades próximas
              </p>
            </Link>

            <Link
              href="/rutas-bus"
              className="p-6 bg-white dark:bg-gray-800 rounded-lg shadow hover:shadow-lg transition-shadow">
              <div className="text-4xl mb-3">🚌</div>
              <h3 className="font-bold text-lg mb-2 dark:text-white">Rutas de Bus</h3>
              <p className="text-gray-600 dark:text-gray-400 text-sm">
                Consulta horarios y paradas de transporte
              </p>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
