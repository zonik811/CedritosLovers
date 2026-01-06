import SportsComingSoon from '@/components/SportsComingSoon';

export default function TennisPage() {
    return (
        <SportsComingSoon
            sport={{
                name: 'Tennis',
                emoji: '🎾',
                color: 'yellow',
                gradient: 'from-yellow-500 to-green-600',
                description: 'Canchas de tennis, clases y torneos. Mejora tu juego en la mejor cancha de Novaterra.',
            }}
        />
    );
}
