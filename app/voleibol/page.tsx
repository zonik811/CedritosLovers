import SportsComingSoon from '@/components/SportsComingSoon';

export default function VoleibolPage() {
    return (
        <SportsComingSoon
            sport={{
                name: 'Voleibol',
                emoji: '🏐',
                color: 'blue',
                gradient: 'from-blue-600 to-cyan-600',
                description: 'Voleibol de playa y cancha. Torneos mixtos y categorías competitivas.',
            }}
        />
    );
}
