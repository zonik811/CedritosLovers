import SportsComingSoon from '@/components/SportsComingSoon';

export default function SquashPage() {
    return (
        <SportsComingSoon
            sport={{
                name: 'Squash',
                emoji: '🎯',
                color: 'red',
                gradient: 'from-red-600 to-orange-600',
                description: 'Cancha de Squash profesional. Reservas, torneos y clases para todos los niveles.',
            }}
        />
    );
}
