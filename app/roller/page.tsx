import SportsComingSoon from '@/components/SportsComingSoon';

export default function RollerPage() {
    return (
        <SportsComingSoon
            sport={{
                name: 'Roller',
                emoji: '🛼',
                color: 'pink',
                gradient: 'from-pink-600 to-purple-600',
                description: 'Pista de patinaje, clases y eventos. Patina con estilo en la mejor pista de Novaterra.',
            }}
        />
    );
}
