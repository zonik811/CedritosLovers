import SportsComingSoon from '@/components/SportsComingSoon';

export default function CiclismoPage() {
    return (
        <SportsComingSoon
            sport={{
                name: 'Ciclismo',
                emoji: '🚴',
                color: 'indigo',
                gradient: 'from-indigo-600 to-blue-600',
                description: 'Rutas de ciclismo, rodadas grupales y eventos. Pedalea con la comunidad ciclista de Novaterra.',
            }}
        />
    );
}
