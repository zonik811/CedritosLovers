import SportsComingSoon from '@/components/SportsComingSoon';

export default function RunningPage() {
    return (
        <SportsComingSoon
            sport={{
                name: 'Running',
                emoji: '🏃',
                color: 'purple',
                gradient: 'from-purple-600 to-pink-600',
                description: 'Club de Running Novaterra. Entrenamientos grupales, carreras y desafíos mensuales.',
            }}
        />
    );
}
