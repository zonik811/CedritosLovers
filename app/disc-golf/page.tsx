import SportsComingSoon from '@/components/SportsComingSoon';

export default function DiscGolfPage() {
    return (
        <SportsComingSoon
            sport={{
                name: 'Disc Golf',
                emoji: '🥏',
                color: 'teal',
                gradient: 'from-teal-600 to-green-600',
                description: 'El primer campo de Disc Golf en Cedritos. Torneos, clases y diversión al aire libre.',
            }}
        />
    );
}
