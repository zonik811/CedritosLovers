'use client';

import { MapPin, Phone, Mail, Briefcase, DollarSign } from 'lucide-react';
import { JOB_TYPES } from '@/lib/types';
import type { Job } from '@/lib/types';

interface JobCardProps {
    job: Job;
}

export default function JobCard({ job }: JobCardProps) {
    const jobType = JOB_TYPES[job.jobType];

    const handleWhatsApp = () => {
        const phone = job.contactPhone.replace(/\D/g, '');
        const message = encodeURIComponent(`Hola, me interesa la oferta de empleo: ${job.title}`);
        window.open(`https://wa.me/57${phone}?text=${message}`, '_blank');
    };

    return (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
            {/* Header with vendor info */}
            <div className="p-5 border-b border-gray-100 dark:border-gray-700">
                <div className="flex items-center gap-3 mb-3">
                    {job.vendorImage ? (
                        <img src={job.vendorImage} alt={job.vendorName} className="w-12 h-12 rounded-full object-cover" />
                    ) : (
                        <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-900 flex items-center justify-center">
                            <Briefcase className="text-emerald-600" size={24} />
                        </div>
                    )}
                    <div>
                        <p className="font-semibold text-gray-900 dark:text-white">{job.vendorName}</p>
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300`}>
                            {jobType.icon} {jobType.name}
                        </span>
                    </div>
                </div>

                <h3 className="text-lg font-bold text-gray-900 dark:text-white line-clamp-2">
                    {job.title}
                </h3>
            </div>

            {/* Content */}
            <div className="p-5">
                <p className="text-gray-600 dark:text-gray-300 text-sm line-clamp-3 mb-4">
                    {job.description}
                </p>

                {/* Details */}
                <div className="space-y-2 text-sm mb-4">
                    {job.salary && (
                        <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
                            <DollarSign size={16} />
                            <span className="font-semibold">{job.salary}</span>
                        </div>
                    )}
                    {job.location && (
                        <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400">
                            <MapPin size={16} />
                            <span>{job.location}</span>
                        </div>
                    )}
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                    <button
                        onClick={handleWhatsApp}
                        className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors font-medium text-sm"
                    >
                        <Phone size={16} />
                        Aplicar
                    </button>
                    {job.contactEmail && (
                        <a
                            href={`mailto:${job.contactEmail}?subject=Aplicación: ${job.title}`}
                            className="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                            title="Enviar correo"
                        >
                            <Mail size={16} />
                        </a>
                    )}
                </div>
            </div>
        </div>
    );
}
