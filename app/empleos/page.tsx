'use client';

import { useState, useEffect } from 'react';
import { Briefcase, Plus, Filter, Loader2 } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { getActiveJobs } from '@/lib/jobs-api';
import { getVendorByUserId } from '@/lib/api';
import { JOB_TYPES } from '@/lib/types';
import type { Job, JobType, Vendor } from '@/lib/types';
import JobCard from '@/components/JobCard';
import JobRequestModal from '@/components/JobRequestModal';

export default function EmpleosPage() {
    const { user } = useAuth();
    const [jobs, setJobs] = useState<Job[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<JobType | 'all'>('all');
    const [showModal, setShowModal] = useState(false);
    const [userVendor, setUserVendor] = useState<Vendor | null>(null);

    useEffect(() => {
        loadJobs();
        if (user) {
            checkVendor();
        }
    }, [filter, user]);

    async function loadJobs() {
        setLoading(true);
        try {
            const data = await getActiveJobs(filter === 'all' ? undefined : filter);
            setJobs(data);
        } catch (error) {
            console.error('Error loading jobs:', error);
        } finally {
            setLoading(false);
        }
    }

    async function checkVendor() {
        if (!user) return;
        try {
            const vendor = await getVendorByUserId(user.$id);
            setUserVendor(vendor);
        } catch (error) {
            console.error('Error checking vendor:', error);
        }
    }

    const handlePublishClick = () => {
        if (!user) {
            window.location.href = '/login';
            return;
        }
        if (!userVendor) {
            alert('Solo vendedores con negocio registrado pueden publicar ofertas de empleo. Registra tu negocio primero.');
            window.location.href = '/solicitar-tienda';
            return;
        }
        setShowModal(true);
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
            {/* Hero */}
            <section className="bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-600 text-white py-16">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <h1 className="text-4xl md:text-5xl font-bold mb-4">
                        💼 Empleos en Novaterra
                    </h1>
                    <p className="text-xl text-emerald-100 max-w-2xl mx-auto mb-8">
                        Encuentra oportunidades de trabajo en negocios de nuestra comunidad
                    </p>
                    <button
                        onClick={handlePublishClick}
                        className="inline-flex items-center gap-2 px-8 py-4 bg-white text-emerald-600 rounded-lg font-semibold text-lg hover:bg-emerald-50 transition-all transform hover:scale-105 shadow-xl"
                    >
                        <Plus size={24} />
                        Publicar Empleo
                    </button>
                    {user && !userVendor && (
                        <p className="mt-4 text-sm text-emerald-200">
                            * Solo vendedores con negocio registrado pueden publicar
                        </p>
                    )}
                </div>
            </section>

            {/* Filters */}
            <section className="sticky top-0 z-10 bg-white dark:bg-gray-800 shadow-md py-4">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center gap-2 overflow-x-auto pb-2">
                        <Filter size={20} className="text-gray-500 flex-shrink-0" />
                        <button
                            onClick={() => setFilter('all')}
                            className={`px-4 py-2 rounded-full font-medium whitespace-nowrap transition-colors ${filter === 'all'
                                    ? 'bg-emerald-600 text-white'
                                    : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200'
                                }`}
                        >
                            Todos
                        </button>
                        {(Object.keys(JOB_TYPES) as JobType[]).map((type) => (
                            <button
                                key={type}
                                onClick={() => setFilter(type)}
                                className={`flex items-center gap-2 px-4 py-2 rounded-full font-medium whitespace-nowrap transition-colors ${filter === type
                                        ? 'bg-emerald-600 text-white'
                                        : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200'
                                    }`}
                            >
                                <span>{JOB_TYPES[type].icon}</span>
                                {JOB_TYPES[type].name}
                            </button>
                        ))}
                    </div>
                </div>
            </section>

            {/* Listings */}
            <section className="py-12">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    {loading ? (
                        <div className="flex items-center justify-center py-20">
                            <Loader2 className="animate-spin text-emerald-600" size={48} />
                        </div>
                    ) : jobs.length === 0 ? (
                        <div className="text-center py-20">
                            <Briefcase className="mx-auto text-gray-400 mb-4" size={64} />
                            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                                No hay empleos disponibles
                            </h2>
                            <p className="text-gray-600 dark:text-gray-400 mb-6">
                                {filter !== 'all'
                                    ? `No hay ofertas de ${JOB_TYPES[filter].name.toLowerCase()} en este momento`
                                    : 'Sé el primero en publicar una oferta'}
                            </p>
                        </div>
                    ) : (
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {jobs.map((job) => (
                                <JobCard key={job.$id} job={job} />
                            ))}
                        </div>
                    )}
                </div>
            </section>

            {/* Modal */}
            {showModal && userVendor && (
                <JobRequestModal
                    vendor={userVendor}
                    onClose={() => setShowModal(false)}
                    onSuccess={loadJobs}
                />
            )}
        </div>
    );
}
