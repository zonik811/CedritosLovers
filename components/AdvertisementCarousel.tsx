'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { getActiveAdvertisements } from '@/lib/advertisements-api';
import type { Advertisement } from '@/lib/types';

export default function AdvertisementCarousel() {
    const [ads, setAds] = useState<Advertisement[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadAds() {
            try {
                const activeAds = await getActiveAdvertisements();
                setAds(activeAds);
            } catch (error) {
                console.error('Error loading ads:', error);
            } finally {
                setLoading(false);
            }
        }
        loadAds();
    }, []);

    // Auto-rotate
    useEffect(() => {
        if (ads.length <= 1) return;

        const interval = setInterval(() => {
            setCurrentIndex((prev) => (prev + 1) % ads.length);
        }, 5000);

        return () => clearInterval(interval);
    }, [ads.length]);

    const goToPrev = useCallback(() => {
        setCurrentIndex((prev) => (prev - 1 + ads.length) % ads.length);
    }, [ads.length]);

    const goToNext = useCallback(() => {
        setCurrentIndex((prev) => (prev + 1) % ads.length);
    }, [ads.length]);

    if (loading || ads.length === 0) {
        return null; // Don't show anything if no ads
    }

    const currentAd = ads[currentIndex];

    return (
        <section className="relative w-full bg-gray-900 overflow-hidden">
            {/* Main Image */}
            <div className="relative h-[300px] md:h-[400px]">
                <Link href={`/vendedor/${currentAd.vendorId}`}>
                    <img
                        src={currentAd.image}
                        alt={currentAd.title}
                        className="w-full h-full object-cover"
                    />
                    {/* Gradient Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />

                    {/* Text Content */}
                    <div className="absolute bottom-0 left-0 right-0 p-6 md:p-10">
                        <div className="max-w-4xl mx-auto">
                            <span className="inline-block px-3 py-1 bg-emerald-500 text-white text-xs font-semibold rounded-full mb-3">
                                📣 Promoción
                            </span>
                            <h2 className="text-2xl md:text-4xl font-bold text-white mb-2">
                                {currentAd.title}
                            </h2>
                            {currentAd.description && (
                                <p className="text-gray-200 text-sm md:text-base max-w-2xl">
                                    {currentAd.description}
                                </p>
                            )}
                            <p className="text-emerald-400 font-medium mt-2">
                                {currentAd.vendorName} →
                            </p>
                        </div>
                    </div>
                </Link>

                {/* Navigation Arrows */}
                {ads.length > 1 && (
                    <>
                        <button
                            onClick={goToPrev}
                            className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/40 text-white p-2 rounded-full transition-colors backdrop-blur-sm"
                            aria-label="Previous ad"
                        >
                            <ChevronLeft size={24} />
                        </button>
                        <button
                            onClick={goToNext}
                            className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/40 text-white p-2 rounded-full transition-colors backdrop-blur-sm"
                            aria-label="Next ad"
                        >
                            <ChevronRight size={24} />
                        </button>
                    </>
                )}
            </div>

            {/* Dots Indicator */}
            {ads.length > 1 && (
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                    {ads.map((_, index) => (
                        <button
                            key={index}
                            onClick={() => setCurrentIndex(index)}
                            className={`w-2 h-2 rounded-full transition-all ${index === currentIndex
                                    ? 'bg-emerald-500 w-6'
                                    : 'bg-white/50 hover:bg-white/80'
                                }`}
                            aria-label={`Go to ad ${index + 1}`}
                        />
                    ))}
                </div>
            )}
        </section>
    );
}
