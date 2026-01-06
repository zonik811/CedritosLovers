import SportsComingSoon from '@/components/SportsComingSoon';

export default function BaloncestoPage() {
    return (
        <SportsComingSoon
            sport={{
                name: 'Baloncesto',
                emoji: '🏀',
                color: 'orange',
                gradient: 'from-orange-600 to-red-600',
                description: 'Cancha de baloncesto, torneos 3x3 y 5x5. Vive la pasión del básquet en Novaterra.',
            }}
        />
    );
}
