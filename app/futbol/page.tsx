import SportsComingSoon from '@/components/SportsComingSoon';

export default function FutbolPage() {
    return (
        <SportsComingSoon
            sport={{
                name: 'Fútbol',
                emoji: '⚽',
                color: 'green',
                gradient: 'from-green-600 to-emerald-600',
                description: 'Únete a la comunidad de fútbol más grande de Novaterra. Torneos, partidos amistosos y mucho más.',
            }}
        />
    );
}
