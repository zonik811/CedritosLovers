import {
    Store,
    Newspaper,
    Calendar,
    Users,
    Megaphone,
    Home,
    ShoppingBag,
    Briefcase,
    Car,
    LogOut
} from 'lucide-react';

interface AdminSidebarProps {
    activeTab: string;
    setActiveTab: (tab: any) => void;
    stats: {
        requests: number;
        vendors: number;
        news: number;
        events: number;
        senior: number;
        ads: number;
        rentals: number;
        classifieds: number;
        jobs: number;
        drivers: number;
    };
    onLogout: () => void;
}

export default function AdminSidebar({ activeTab, setActiveTab, stats, onLogout }: AdminSidebarProps) {
    const menuItems = [
        {
            id: 'requests',
            label: 'Solicitudes',
            icon: Store,
            count: stats.requests,
            color: 'emerald'
        },
        {
            id: 'vendors',
            label: 'Vendedores',
            icon: Store,
            count: stats.vendors,
            countLabel: `(${stats.vendors})`,
            color: 'emerald'
        },
        {
            id: 'news',
            label: 'Noticias',
            icon: Newspaper,
            count: stats.news,
            countLabel: `(${stats.news})`,
            color: 'emerald'
        },
        {
            id: 'events',
            label: 'Eventos',
            icon: Calendar,
            count: stats.events,
            countLabel: `(${stats.events})`,
            color: 'emerald'
        },
        {
            id: 'senior',
            label: 'Adulto Mayor',
            icon: Users,
            count: stats.senior,
            countLabel: `(${stats.senior})`,
            color: 'emerald'
        },
        {
            id: 'ads',
            label: 'Publicidad',
            icon: Megaphone,
            count: stats.ads,
            color: 'amber'
        },
        {
            id: 'rentals',
            label: 'Arriendos',
            icon: Home,
            count: stats.rentals,
            color: 'blue'
        },
        {
            id: 'classifieds',
            label: 'Clasificados',
            icon: ShoppingBag,
            count: stats.classifieds,
            color: 'purple'
        },
        {
            id: 'jobs',
            label: 'Empleos',
            icon: Briefcase,
            count: stats.jobs,
            color: 'teal'
        },
        {
            id: 'drivers',
            label: 'Conductores',
            icon: Car,
            count: stats.drivers,
            color: 'blue'
        }
    ];

    return (
        <div className="w-64 bg-white shadow-lg min-h-screen flex flex-col fixed left-0 top-0 h-full overflow-y-auto z-10">
            <div className="p-6 border-b border-gray-200 bg-emerald-600">
                <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                    <Store className="text-white" />
                    Admin
                </h1>
                <p className="text-emerald-100 text-xs mt-1">Panel de Control</p>
            </div>

            <nav className="flex-1 p-4 space-y-2">
                {menuItems.map((item) => {
                    const isActive = activeTab === item.id;
                    const Icon = item.icon;
                    // Dynamic color classes map
                    const activeBg = {
                        emerald: 'bg-emerald-50 text-emerald-700 border-emerald-600',
                        amber: 'bg-amber-50 text-amber-700 border-amber-600',
                        blue: 'bg-blue-50 text-blue-700 border-blue-600',
                        purple: 'bg-purple-50 text-purple-700 border-purple-600',
                        teal: 'bg-teal-50 text-teal-700 border-teal-600'
                    }[item.color] || 'bg-gray-100';

                    const badgeBg = {
                        emerald: 'bg-emerald-600',
                        amber: 'bg-amber-500',
                        blue: 'bg-blue-500',
                        purple: 'bg-purple-500',
                        teal: 'bg-teal-500'
                    }[item.color] || 'bg-gray-500';

                    return (
                        <button
                            key={item.id}
                            onClick={() => setActiveTab(item.id)}
                            className={`w-full flex items-center justify-between p-3 rounded-lg transition-all duration-200 border-l-4 ${isActive
                                    ? activeBg
                                    : 'border-transparent hover:bg-gray-50 text-gray-600'
                                }`}
                        >
                            <div className="flex items-center gap-3">
                                <Icon size={20} className={isActive ? `text-${item.color}-600` : 'text-gray-400'} />
                                <span className="font-medium">{item.label}</span>
                            </div>

                            {/* Show badge for pending items (requests, ads, etc) */}
                            {['requests', 'ads', 'rentals', 'classifieds', 'jobs', 'drivers'].includes(item.id) && item.count > 0 && (
                                <span className={`${badgeBg} text-white text-xs px-2 py-0.5 rounded-full font-bold shadow-sm`}>
                                    {item.count}
                                </span>
                            )}

                            {/* Show simple count for standard collections */}
                            {!['requests', 'ads', 'rentals', 'classifieds', 'jobs', 'drivers'].includes(item.id) && (
                                <span className="text-xs text-gray-400 font-medium">
                                    {item.count}
                                </span>
                            )}
                        </button>
                    );
                })}
            </nav>

            <div className="p-4 border-t border-gray-200">
                <button
                    onClick={onLogout}
                    className="w-full flex items-center justify-center gap-2 p-3 text-red-600 hover:bg-red-50 rounded-lg transition-colors font-medium"
                >
                    <LogOut size={20} />
                    Cerrar Sesión
                </button>
            </div>
        </div>
    );
}
