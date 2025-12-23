import { Star } from 'lucide-react';

interface RatingStarsProps {
    rating: number;
    size?: number;
    showNumber?: boolean;
}

export default function RatingStars({ rating, size = 20, showNumber = false }: RatingStarsProps) {
    return (
        <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
                <Star
                    key={star}
                    size={size}
                    className={
                        star <= Math.floor(rating)
                            ? 'text-yellow-400 fill-yellow-400'
                            : star - 0.5 <= rating
                                ? 'text-yellow-400 fill-yellow-200'
                                : 'text-gray-300'
                    }
                />
            ))}
            {showNumber && (
                <span className="ml-2 text-sm font-medium text-gray-700">
                    {rating.toFixed(1)}
                </span>
            )}
        </div>
    );
}
