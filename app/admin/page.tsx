'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { databases, DATABASE_ID, COLLECTION_IDS } from '@/lib/appwrite';
import { Query, ID } from 'appwrite';
import type { VendorRequest, VendorStatus, News, Event, Vendor, SeniorActivity, Advertisement, Rental, Classified, Job, Driver } from '@/lib/types';
import { getAllVendors, deleteVendor, toggleVendorStatus, getAllSeniorActivities, deleteSeniorActivity, updateVendor, createSeniorActivity, updateSeniorActivity } from '@/lib/api';
import { getPendingAdvertisements, approveAdvertisement, rejectAdvertisement, getAllAdvertisements } from '@/lib/advertisements-api';
import { getPendingRentals, approveRental, rejectRental } from '@/lib/rentals-api';
import { getPendingClassifieds, approveClassified, rejectClassified } from '@/lib/classifieds-api';
import { getPendingJobs, approveJob, rejectJob } from '@/lib/jobs-api';
import { getPendingDrivers, approveDriver, rejectDriver } from '@/lib/shared-rides-api';
import { Loader2, CheckCircle, XCircle, Clock, Store, Newspaper, Pencil, Trash2, Plus, Calendar, Users, Megaphone, Home, ShoppingBag, Briefcase, Car } from 'lucide-react';
import NewsFormModal from '@/components/NewsFormModal';
import EventFormModal from '@/components/EventFormModal';
import VendorEditModal from '@/components/VendorEditModal';
import SeniorActivityFormModal from '@/components/SeniorActivityFormModal';

type TabType = 'requests' | 'vendors' | 'news' | 'events' | 'senior' | 'ads' | 'rentals' | 'classifieds' | 'jobs' | 'drivers';
type SeniorSubTab = 'activities' | 'services';

export default function AdminDashboard() {
    const router = useRouter();
    const { user, loading: authLoading } = useAuth();
    const [activeTab, setActiveTab] = useState<TabType>('requests');
    const [requests, setRequests] = useState<VendorRequest[]>([]);
    const [vendors, setVendors] = useState<Vendor[]>([]);
    const [news, setNews] = useState<News[]>([]);
    const [events, setEvents] = useState<Event[]>([]);
    const [loading, setLoading] = useState(true);
    const [processingId, setProcessingId] = useState<string | null>(null);
    const [userRole, setUserRole] = useState<string | null>(null);
    const [showNewsModal, setShowNewsModal] = useState(false);
    const [editingNews, setEditingNews] = useState<News | undefined>();
    const [showEventModal, setShowEventModal] = useState(false);
    const [editingEvent, setEditingEvent] = useState<Event | undefined>();
    const [showVendorModal, setShowVendorModal] = useState(false);
    const [editingVendor, setEditingVendor] = useState<Vendor | undefined>();
    const [seniorActivities, setSeniorActivities] = useState<SeniorActivity[]>([]);
    const [seniorSubTab, setSeniorSubTab] = useState<SeniorSubTab>('activities');
    const [showSeniorActivityModal, setShowSeniorActivityModal] = useState(false);
    const [editingSeniorActivity, setEditingSeniorActivity] = useState<SeniorActivity | undefined>();

    // Advertisement state
    const [pendingAds, setPendingAds] = useState<Advertisement[]>([]);

    // Rentals state
    const [pendingRentals, setPendingRentals] = useState<Rental[]>([]);

    // Classifieds state
    const [pendingClassifieds, setPendingClassifieds] = useState<Classified[]>([]);

    // Jobs state
    const [pendingJobs, setPendingJobs] = useState<Job[]>([]);

    // Drivers state
    const [pendingDrivers, setPendingDrivers] = useState<Driver[]>([]);

    useEffect(() => {
        if (!authLoading && !user) {
            router.push('/login');
        }
    }, [user, authLoading, router]);

    useEffect(() => {
        async function checkAdminAccess() {
            if (user) {
                try {
                    const profile = await databases.getDocument(
                        DATABASE_ID,
                        COLLECTION_IDS.USERS,
                        user.$id
                    );
                    setUserRole(profile.role);

                    // Allow admin and senior_coordinator
                    if (profile.role !== 'admin' && profile.role !== 'senior_coordinator') {
                        router.push('/');
                        return;
                    }

                    // If senior_coordinator, only load senior data and set active tab
                    if (profile.role === 'senior_coordinator') {
                        setActiveTab('senior');
                        loadSeniorActivities();
                        loadVendors(); // Needed for services sub-tab
                    } else {
                        // Admin loads everything
                        loadRequests();
                        loadVendors();
                        loadNews();
                        loadEvents();
                    }
                } catch (error: any) {
                    console.error('Error checking admin access:', error);

                    // If user profile doesn't exist, show specific error
                    if (error.code === 404) {
                        alert('Tu cuenta no tiene un perfil de usuario. Por favor contacta al administrador del sistema.');
                        setLoading(false);
                        return;
                    }

                    router.push('/');
                } finally {
                    setLoading(false);
                }
            }
        }

        checkAdminAccess();
    }, [user, router]);

    async function loadRequests() {
        try {
            const response = await databases.listDocuments(
                DATABASE_ID,
                COLLECTION_IDS.VENDOR_REQUESTS,
                [Query.equal('status', 'pending'), Query.orderDesc('submittedAt')]
            );
            setRequests(response.documents as unknown as VendorRequest[]);
        } catch (error) {
            console.error('Error loading requests:', error);
        } finally {
            setLoading(false);
        }
    }

    async function loadNews() {
        try {
            const response = await databases.listDocuments(
                DATABASE_ID,
                COLLECTION_IDS.NEWS,
                [Query.orderDesc('publishedAt'), Query.limit(50)]
            );
            setNews(response.documents as unknown as News[]);
        } catch (error) {
            console.error('Error loading news:', error);
        }
    }

    async function loadVendors() {
        try {
            const allVendors = await getAllVendors();
            setVendors(allVendors);
        } catch (error) {
            console.error('Error loading vendors:', error);
        }
    }

    async function handleToggleVendorStatus(vendorId: string, currentStatus: boolean) {
        if (!confirm(`¿${currentStatus ? 'Desactivar' : 'Activar'} este vendedor?`)) return;

        try {
            await toggleVendorStatus(vendorId, !currentStatus);
            alert(`✅ Vendedor ${!currentStatus ? 'activado' : 'desactivado'}`);
            loadVendors();
        } catch (error: any) {
            console.error('Error toggling vendor status:', error);
            alert(`❌ Error: ${error.message}`);
        }
    }

    async function handleDeleteVendor(vendorId: string, vendorName: string) {
        if (!confirm(`¿Eliminar permanentemente "${vendorName}"? Esta acción no se puede deshacer.`)) return;

        try {
            await deleteVendor(vendorId);
            alert('✅ Vendedor eliminado');
            loadVendors();
        } catch (error: any) {
            console.error('Error deleting vendor:', error);
            alert(`❌ Error: ${error.message}`);
        }
    }

    async function handleSaveVendor(vendorId: string, updates: Partial<Vendor>) {
        try {
            await databases.updateDocument(
                DATABASE_ID,
                COLLECTION_IDS.VENDORS,
                vendorId,
                updates
            );
            alert('✅ Vendedor actualizado exitosamente');
            loadVendors();
        } catch (error: any) {
            console.error('Error updating vendor:', error);
            throw error;
        }
    }

    async function loadSeniorActivities() {
        try {
            const activities = await getAllSeniorActivities();
            setSeniorActivities(activities);
        } catch (error: any) {
            console.error('Error loading senior activities:', error);
        }
    }

    async function handleDeleteSeniorActivity(activityId: string, title: string) {
        if (!confirm(`¿Eliminar "${title}"?`)) return;

        try {
            await deleteSeniorActivity(activityId);
            alert('✅ Actividad eliminada');
            loadSeniorActivities();
        } catch (error: any) {
            console.error('Error deleting activity:', error);
            alert(`❌ Error: ${error.message}`);
        }
    }

    async function handleToggleSeniorFriendly(vendorId: string, currentValue: boolean) {
        try {
            await updateVendor(vendorId, { isSeniorFriendly: !currentValue });
            loadVendors();
        } catch (error: any) {
            console.error('Error toggling senior friendly:', error);
            alert(`❌ Error: ${error.message}`);
        }
    }

    async function handleSaveSeniorActivity(activityData: Omit<SeniorActivity, '$id' | '$createdAt' | '$updatedAt'>) {
        try {
            if (editingSeniorActivity) {
                // Update existing activity
                await updateSeniorActivity(editingSeniorActivity.$id, activityData);
                alert('✅ Actividad actualizada');
            } else {
                // Create new activity
                await createSeniorActivity(activityData);
                alert('✅ Actividad creada');
            }
            loadSeniorActivities();
            setShowSeniorActivityModal(false);
            setEditingSeniorActivity(undefined);
        } catch (error: any) {
            console.error('Error saving activity:', error);
            throw error; // Let modal handle the error
        }
    }

    function handleEditSeniorActivity(activity: SeniorActivity) {
        setEditingSeniorActivity(activity);
        setShowSeniorActivityModal(true);
    }

    function handleNewSeniorActivity() {
        setEditingSeniorActivity(undefined);
        setShowSeniorActivityModal(true);
    }

    async function loadEvents() {
        try {
            const response = await databases.listDocuments(
                DATABASE_ID,
                COLLECTION_IDS.EVENTS,
                [Query.orderDesc('eventDate'), Query.limit(50)]
            );
            setEvents(response.documents as unknown as Event[]);
        } catch (error) {
            console.error('Error loading events:', error);
        }
    }

    async function handleApprove(request: VendorRequest) {
        setProcessingId(request.$id);
        try {
            const vendorData = {
                userId: request.userId || user!.$id,
                name: request.businessName,
                description: request.description,
                categoryId: request.categoryId,
                subcategoryId: request.subcategoryId,
                contactType: request.contactType,
                whatsappNumber: request.whatsappNumber || '',
                catalogUrl: (request as any).catalogUrl || '',
                logo: request.logo || '',
                coverImage: request.coverImage || '',
                address: (request as any).address || 'Por definir',
                hours: 'Lun-Dom 9:00-18:00',
                status: 'approved' as VendorStatus,
                isActive: true,
                averageRating: 0,
                totalReviews: 0,
            };

            // Create vendor
            await databases.createDocument(
                DATABASE_ID,
                COLLECTION_IDS.VENDORS,
                ID.unique(),
                vendorData
            );

            // Update vendor request status
            await databases.updateDocument(
                DATABASE_ID,
                COLLECTION_IDS.VENDOR_REQUESTS,
                request.$id,
                { status: 'approved' }
            );

            // Update user role to 'entrepreneur'
            try {
                await databases.updateDocument(
                    DATABASE_ID,
                    COLLECTION_IDS.USERS,
                    request.userId,
                    { role: 'entrepreneur' }
                );
            } catch (roleError) {
                console.warn('Could not update user role:', roleError);
                // Continue even if role update fails
            }

            alert(`✅ Vendor "${request.businessName}" creado y publicado en el catálogo!`);
            loadRequests();
        } catch (error: any) {
            console.error('Error approving request:', error);
            alert(`❌ Error: ${error.message}`);
        } finally {
            setProcessingId(null);
        }
    }

    async function handleReject(request: VendorRequest) {
        const notes = prompt('Razón del rechazo (opcional):');

        setProcessingId(request.$id);
        try {
            await databases.updateDocument(
                DATABASE_ID,
                COLLECTION_IDS.VENDOR_REQUESTS,
                request.$id,
                {
                    status: 'rejected',
                    adminNotes: notes || ''
                }
            );

            alert(`✅ Solicitud rechazada`);
            loadRequests();
        } catch (error: any) {
            console.error('Error rejecting request:', error);
            alert(`❌ Error: ${error.message}`);
        } finally {
            setProcessingId(null);
        }
    }

    async function handleDeleteNews(newsId: string) {
        if (!confirm('¿Eliminar esta noticia?')) return;

        try {
            await databases.deleteDocument(
                DATABASE_ID,
                COLLECTION_IDS.NEWS,
                newsId
            );
            alert('✅ Noticia eliminada');
            loadNews();
        } catch (error: any) {
            console.error('Error deleting news:', error);
            alert(`❌ Error: ${error.message}`);
        }
    }

    function handleEditNews(article: News) {
        setEditingNews(article);
        setShowNewsModal(true);
    }

    function handleNewsSuccess() {
        loadNews();
        setEditingNews(undefined);
    }

    async function handleDeleteEvent(eventId: string) {
        if (!confirm('¿Eliminar este evento?')) return;

        try {
            await databases.deleteDocument(
                DATABASE_ID,
                COLLECTION_IDS.EVENTS,
                eventId
            );
            alert('✅ Evento eliminado');
            loadEvents();
        } catch (error: any) {
            console.error('Error deleting event:', error);
            alert(`❌ Error: ${error.message}`);
        }
    }

    function handleEditEvent(event: Event) {
        setEditingEvent(event);
        setShowEventModal(true);
    }

    function handleEventSuccess() {
        loadEvents();
        setEditingEvent(undefined);
    }

    // Advertisement functions
    async function loadAds() {
        const ads = await getPendingAdvertisements();
        setPendingAds(ads);
    }

    async function handleApproveAd(adId: string) {
        if (!user) return;
        setProcessingId(adId);
        try {
            await approveAdvertisement(adId, user.$id);
            await loadAds();
        } catch (error) {
            console.error('Error approving ad:', error);
            alert('Error al aprobar la publicidad');
        } finally {
            setProcessingId(null);
        }
    }

    async function handleRejectAd(adId: string) {
        if (!user) return;
        if (!confirm('¿Estás seguro de rechazar esta solicitud?')) return;
        setProcessingId(adId);
        try {
            await rejectAdvertisement(adId, user.$id);
            await loadAds();
        } catch (error) {
            console.error('Error rejecting ad:', error);
            alert('Error al rechazar la publicidad');
        } finally {
            setProcessingId(null);
        }
    }

    // Rental functions
    async function loadRentals() {
        const rentals = await getPendingRentals();
        setPendingRentals(rentals);
    }

    async function handleApproveRental(rentalId: string) {
        if (!user) return;
        setProcessingId(rentalId);
        try {
            await approveRental(rentalId, user.$id);
            await loadRentals();
        } catch (error) {
            console.error('Error approving rental:', error);
            alert('Error al aprobar el arriendo');
        } finally {
            setProcessingId(null);
        }
    }

    async function handleRejectRental(rentalId: string) {
        if (!user) return;
        if (!confirm('¿Estás seguro de rechazar este arriendo?')) return;
        setProcessingId(rentalId);
        try {
            await rejectRental(rentalId, user.$id);
            await loadRentals();
        } catch (error) {
            console.error('Error rejecting rental:', error);
            alert('Error al rechazar el arriendo');
        } finally {
            setProcessingId(null);
        }
    }

    // Classified functions
    async function loadClassifieds() {
        const items = await getPendingClassifieds();
        setPendingClassifieds(items);
    }

    async function handleApproveClassified(classifiedId: string) {
        if (!user) return;
        setProcessingId(classifiedId);
        try {
            await approveClassified(classifiedId, user.$id);
            await loadClassifieds();
        } catch (error) {
            console.error('Error approving classified:', error);
            alert('Error al aprobar el artículo');
        } finally {
            setProcessingId(null);
        }
    }

    async function handleRejectClassified(classifiedId: string) {
        if (!user) return;
        if (!confirm('¿Estás seguro de rechazar este artículo?')) return;
        setProcessingId(classifiedId);
        try {
            await rejectClassified(classifiedId, user.$id);
            await loadClassifieds();
        } catch (error) {
            console.error('Error rejecting classified:', error);
            alert('Error al rechazar el artículo');
        } finally {
            setProcessingId(null);
        }
    }

    // Job functions
    async function loadJobs() {
        const jobs = await getPendingJobs();
        setPendingJobs(jobs);
    }

    async function handleApproveJob(jobId: string) {
        if (!user) return;
        setProcessingId(jobId);
        try {
            await approveJob(jobId, user.$id);
            await loadJobs();
        } catch (error) {
            console.error('Error approving job:', error);
            alert('Error al aprobar el empleo');
        } finally {
            setProcessingId(null);
        }
    }

    async function handleRejectJob(jobId: string) {
        if (!user) return;
        if (!confirm('¿Estás seguro de rechazar este empleo?')) return;
        setProcessingId(jobId);
        try {
            await rejectJob(jobId, user.$id);
            await loadJobs();
        } catch (error) {
            console.error('Error rejecting job:', error);
            alert('Error al rechazar el empleo');
        } finally {
            setProcessingId(null);
        }
    }

    // Driver functions
    async function loadDrivers() {
        const drivers = await getPendingDrivers();
        setPendingDrivers(drivers);
    }

    async function handleApproveDriver(driverId: string) {
        if (!user) return;
        setProcessingId(driverId);
        try {
            await approveDriver(driverId, user.$id);
            await loadDrivers();
        } catch (error) {
            console.error('Error approving driver:', error);
            alert('Error al aprobar conductor');
        } finally {
            setProcessingId(null);
        }
    }

    async function handleRejectDriver(driverId: string) {
        if (!user) return;
        if (!confirm('¿Estás seguro de rechazar este conductor?')) return;
        setProcessingId(driverId);
        try {
            await rejectDriver(driverId, user.$id);
            await loadDrivers();
        } catch (error) {
            console.error('Error rejecting driver:', error);
            alert('Error al rechazar conductor');
        } finally {
            setProcessingId(null);
        }
    }

    if (authLoading || loading || !userRole) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <Loader2 className="animate-spin text-emerald-600 mx-auto mb-4" size={48} />
                    <p className="text-gray-600">Verificando permisos...</p>
                </div>
            </div>
        );
    }

    if (userRole !== 'admin') {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <XCircle className="text-red-600 mx-auto mb-4" size={48} />
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Acceso Denegado</h2>
                    <p className="text-gray-600">No tienes permisos para acceder a esta página</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 flex">
            {/* Sidebar */}
            <div className="w-64 bg-white shadow-lg min-h-screen">
                <div className="p-6 border-b border-gray-200">
                    <h1 className="text-2xl font-bold text-gray-900">Admin</h1>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 p-8">

                {/* Tabs */}
                <div className="bg-white rounded-lg shadow mb-6">
                    <div className="border-b border-gray-200 overflow-x-auto">
                        <div className="flex flex-wrap lg:flex-nowrap min-w-max lg:min-w-0">
                            {userRole === 'admin' && (
                                <>
                                    <button
                                        onClick={() => setActiveTab('requests')}
                                        className={`px-6 py-4 font-medium border-b-2 transition-colors ${activeTab === 'requests'
                                            ? 'border-emerald-600 text-emerald-600'
                                            : 'border-transparent text-gray-600 hover:text-gray-900'
                                            }`}
                                    >
                                        <div className="flex items-center gap-2">
                                            <Store size={20} />
                                            Solicitudes de Vendedores
                                            {requests.length > 0 && (
                                                <span className="bg-emerald-600 text-white text-xs px-2 py-1 rounded-full">
                                                    {requests.length}
                                                </span>
                                            )}
                                        </div>
                                    </button>
                                    <button
                                        onClick={() => setActiveTab('vendors')}
                                        className={`px-6 py-4 font-medium border-b-2 transition-colors ${activeTab === 'vendors'
                                            ? 'border-emerald-600 text-emerald-600'
                                            : 'border-transparent text-gray-600 hover:text-gray-900'
                                            }`}
                                    >
                                        <div className="flex items-center gap-2">
                                            <Store size={20} />
                                            Vendedores
                                            <span className="text-xs text-gray-500">({vendors.length})</span>
                                        </div>
                                    </button>
                                    <button
                                        onClick={() => setActiveTab('news')}
                                        className={`px-6 py-4 font-medium border-b-2 transition-colors ${activeTab === 'news'
                                            ? 'border-emerald-600 text-emerald-600'
                                            : 'border-transparent text-gray-600 hover:text-gray-900'
                                            }`}
                                    >
                                        <div className="flex items-center gap-2">
                                            <Newspaper size={20} />
                                            Noticias
                                            <span className="text-xs text-gray-500">({news.length})</span>
                                        </div>
                                    </button>
                                    <button
                                        onClick={() => setActiveTab('events')}
                                        className={`px-6 py-4 font-medium border-b-2 transition-colors ${activeTab === 'events'
                                            ? 'border-emerald-600 text-emerald-600'
                                            : 'border-transparent text-gray-600 hover:text-gray-900'
                                            }`}
                                    >
                                        <div className="flex items-center gap-2">
                                            <Calendar size={20} />
                                            Eventos
                                            <span className="text-xs text-gray-500">({events.length})</span>
                                        </div>
                                    </button>
                                </>
                            )}
                            <button
                                onClick={() => {
                                    setActiveTab('senior');
                                    loadSeniorActivities();
                                }}
                                className={`px-6 py-4 font-medium border-b-2 transition-colors ${activeTab === 'senior'
                                    ? 'border-emerald-600 text-emerald-600'
                                    : 'border-transparent text-gray-600 hover:text-gray-900'
                                    }`}
                            >
                                <div className="flex items-center gap-2">
                                    <Users size={20} />
                                    Adulto Mayor
                                    <span className="text-xs text-gray-500">({seniorActivities.length})</span>
                                </div>
                            </button>
                            <button
                                onClick={() => {
                                    setActiveTab('ads');
                                    loadAds();
                                }}
                                className={`px-6 py-4 font-medium border-b-2 transition-colors ${activeTab === 'ads'
                                    ? 'border-amber-600 text-amber-600'
                                    : 'border-transparent text-gray-600 hover:text-gray-900'
                                    }`}
                            >
                                <div className="flex items-center gap-2">
                                    <Megaphone size={20} />
                                    Publicidad
                                    {pendingAds.length > 0 && (
                                        <span className="bg-amber-500 text-white text-xs px-2 py-1 rounded-full">
                                            {pendingAds.length}
                                        </span>
                                    )}
                                </div>
                            </button>
                            <button
                                onClick={() => {
                                    setActiveTab('rentals');
                                    loadRentals();
                                }}
                                className={`px-6 py-4 font-medium border-b-2 transition-colors ${activeTab === 'rentals'
                                    ? 'border-blue-600 text-blue-600'
                                    : 'border-transparent text-gray-600 hover:text-gray-900'
                                    }`}
                            >
                                <div className="flex items-center gap-2">
                                    <Home size={20} />
                                    Arriendos
                                    {pendingRentals.length > 0 && (
                                        <span className="bg-blue-500 text-white text-xs px-2 py-1 rounded-full">
                                            {pendingRentals.length}
                                        </span>
                                    )}
                                </div>
                            </button>
                            <button
                                onClick={() => {
                                    setActiveTab('classifieds');
                                    loadClassifieds();
                                }}
                                className={`px-6 py-4 font-medium border-b-2 transition-colors ${activeTab === 'classifieds'
                                    ? 'border-purple-600 text-purple-600'
                                    : 'border-transparent text-gray-600 hover:text-gray-900'
                                    }`}
                            >
                                <div className="flex items-center gap-2">
                                    <ShoppingBag size={20} />
                                    Clasificados
                                    {pendingClassifieds.length > 0 && (
                                        <span className="bg-purple-500 text-white text-xs px-2 py-1 rounded-full">
                                            {pendingClassifieds.length}
                                        </span>
                                    )}
                                </div>
                            </button>
                            <button
                                onClick={() => {
                                    setActiveTab('jobs');
                                    loadJobs();
                                }}
                                className={`px-6 py-4 font-medium border-b-2 transition-colors ${activeTab === 'jobs'
                                    ? 'border-teal-600 text-teal-600'
                                    : 'border-transparent text-gray-600 hover:text-gray-900'
                                    }`}
                            >
                                <div className="flex items-center gap-2">
                                    <Briefcase size={20} />
                                    Empleos
                                    {pendingJobs.length > 0 && (
                                        <span className="bg-teal-500 text-white text-xs px-2 py-1 rounded-full">
                                            {pendingJobs.length}
                                        </span>
                                    )}
                                </div>
                            </button>
                            <button
                                onClick={() => {
                                    setActiveTab('drivers');
                                    loadDrivers();
                                }}
                                className={`px-6 py-4 font-medium border-b-2 transition-colors ${activeTab === 'drivers'
                                    ? 'border-blue-600 text-blue-600'
                                    : 'border-transparent text-gray-600 hover:text-gray-900'
                                    }`}
                            >
                                <div className="flex items-center gap-2">
                                    <Car size={20} />
                                    Conductores
                                    {pendingDrivers.length > 0 && (
                                        <span className="bg-blue-500 text-white text-xs px-2 py-1 rounded-full">
                                            {pendingDrivers.length}
                                        </span>
                                    )}
                                </div>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Vendor Requests Tab */}
                {activeTab === 'requests' && (
                    <div className="space-y-4">
                        {requests.length === 0 ? (
                            <div className="bg-white rounded-lg p-12 text-center">
                                <CheckCircle className="text-green-500 mx-auto mb-4" size={64} />
                                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                                    No hay solicitudes pendientes
                                </h3>
                                <p className="text-gray-600">Todas las solicitudes han sido procesadas</p>
                            </div>
                        ) : (
                            requests.map((request) => (
                                <div key={request.$id} className="bg-white rounded-lg shadow p-6">
                                    <div className="flex items-start justify-between">
                                        <div className="flex-1">
                                            <h3 className="text-xl font-bold text-gray-900 mb-2">
                                                {request.businessName}
                                            </h3>
                                            <p className="text-gray-700 mb-4">{request.description}</p>
                                            <div className="grid grid-cols-2 gap-4 text-sm">
                                                <div>
                                                    <span className="font-semibold text-gray-900">Email:</span>
                                                    <span className="ml-2 text-gray-600">{request.email}</span>
                                                </div>
                                                <div>
                                                    <span className="font-semibold text-gray-900">WhatsApp:</span>
                                                    <span className="ml-2 text-gray-600">
                                                        {request.whatsappNumber || 'No proporcionado'}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex gap-2 ml-6">
                                            <button
                                                onClick={() => handleApprove(request)}
                                                disabled={processingId === request.$id}
                                                className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors disabled:opacity-50 flex items-center gap-2"
                                            >
                                                {processingId === request.$id ? (
                                                    <Loader2 className="animate-spin" size={16} />
                                                ) : (
                                                    <CheckCircle size={16} />
                                                )}
                                                Aprobar
                                            </button>
                                            <button
                                                onClick={() => handleReject(request)}
                                                disabled={processingId === request.$id}
                                                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 flex items-center gap-2"
                                            >
                                                <XCircle size={16} />
                                                Rechazar
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                )}

                {/* Vendors Tab */}
                {activeTab === 'vendors' && (
                    <div className="space-y-4">
                        {vendors.length === 0 ? (
                            <div className="bg-white rounded-lg p-12 text-center">
                                <Store className="text-gray-400 mx-auto mb-4" size={64} />
                                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                                    No hay vendedores
                                </h3>
                                <p className="text-gray-600">Los vendedores aparecerán aquí una vez aprobados</p>
                            </div>
                        ) : (
                            vendors.map((vendor) => (
                                <div key={vendor.$id} className="bg-white rounded-lg shadow p-6">
                                    <div className="flex items-start justify-between">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-3 mb-2">
                                                <h3 className="text-xl font-bold text-gray-900">
                                                    {vendor.name}
                                                </h3>
                                                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${vendor.isActive
                                                    ? 'bg-green-100 text-green-700'
                                                    : 'bg-gray-100 text-gray-700'
                                                    }`}>
                                                    {vendor.isActive ? 'Activo' : 'Inactivo'}
                                                </span>
                                            </div>
                                            <p className="text-gray-700 mb-4">{vendor.description}</p>
                                            <div className="grid grid-cols-2 gap-4 text-sm">
                                                <div>
                                                    <span className="font-semibold text-gray-900">Contacto:</span>
                                                    <span className="ml-2 text-gray-600">
                                                        {vendor.contactType === 'whatsapp' ? `📱 ${vendor.whatsappNumber}` : '🌐 Catálogo Digital'}
                                                    </span>
                                                </div>
                                                <div>
                                                    <span className="font-semibold text-gray-900">Rating:</span>
                                                    <span className="ml-2 text-gray-600">
                                                        ⭐ {vendor.averageRating.toFixed(1)} ({vendor.totalReviews} reseñas)
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex gap-2 ml-6">
                                            <button
                                                onClick={() => {
                                                    setEditingVendor(vendor);
                                                    setShowVendorModal(true);
                                                }}
                                                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
                                            >
                                                <Pencil size={16} />
                                                Editar
                                            </button>
                                            <button
                                                onClick={() => handleToggleVendorStatus(vendor.$id, vendor.isActive)}
                                                className={`px-4 py-2 rounded-lg transition-colors flex items-center gap-2 ${vendor.isActive
                                                    ? 'bg-yellow-600 text-white hover:bg-yellow-700'
                                                    : 'bg-green-600 text-white hover:bg-green-700'
                                                    }`}
                                            >
                                                {vendor.isActive ? (
                                                    <>
                                                        <XCircle size={16} />
                                                        Desactivar
                                                    </>
                                                ) : (
                                                    <>
                                                        <CheckCircle size={16} />
                                                        Activar
                                                    </>
                                                )}
                                            </button>
                                            <button
                                                onClick={() => handleDeleteVendor(vendor.$id, vendor.name)}
                                                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center gap-2"
                                            >
                                                <Trash2 size={16} />
                                                Eliminar
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                )}

                {/* News Tab */}
                {activeTab === 'news' && (
                    <div>
                        <div className="mb-6 flex justify-end">
                            <button
                                onClick={() => {
                                    setEditingNews(undefined);
                                    setShowNewsModal(true);
                                }}
                                className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors flex items-center gap-2"
                            >
                                <Plus size={20} />
                                Nueva Noticia
                            </button>
                        </div>

                        <div className="space-y-4">
                            {news.length === 0 ? (
                                <div className="bg-white rounded-lg p-12 text-center">
                                    <Newspaper className="text-gray-400 mx-auto mb-4" size={64} />
                                    <h3 className="text-xl font-semibold text-gray-900 mb-2">
                                        No hay noticias publicadas
                                    </h3>
                                    <p className="text-gray-600">Crea tu primera noticia</p>
                                </div>
                            ) : (
                                news.map((article) => (
                                    <div key={article.$id} className="bg-white rounded-lg shadow p-6">
                                        <div className="flex items-start justify-between">
                                            <div className="flex-1">
                                                <h3 className="text-xl font-bold text-gray-900 mb-2">
                                                    {article.title}
                                                </h3>
                                                <p className="text-gray-600 text-sm mb-3">{article.excerpt}</p>
                                                <div className="flex items-center gap-4 text-sm text-gray-500">
                                                    <span>
                                                        {new Date(article.publishedAt).toLocaleDateString('es-ES')}
                                                    </span>
                                                    <span className={`px-2 py-1 rounded-full text-xs ${article.isPublished
                                                        ? 'bg-green-100 text-green-700'
                                                        : 'bg-gray-100 text-gray-700'
                                                        }`}>
                                                        {article.isPublished ? 'Publicada' : 'Borrador'}
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="flex gap-2 ml-6">
                                                <button
                                                    onClick={() => handleEditNews(article)}
                                                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
                                                >
                                                    <Pencil size={16} />
                                                    Editar
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteNews(article.$id)}
                                                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center gap-2"
                                                >
                                                    <Trash2 size={16} />
                                                    Eliminar
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                )}

                {/* Events Tab */}
                {activeTab === 'events' && (
                    <div>
                        <div className="mb-6 flex justify-end">
                            <button
                                onClick={() => {
                                    setEditingEvent(undefined);
                                    setShowEventModal(true);
                                }}
                                className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors flex items-center gap-2"
                            >
                                <Plus size={20} />
                                Nuevo Evento
                            </button>
                        </div>

                        <div className="space-y-4">
                            {events.length === 0 ? (
                                <div className="bg-white rounded-lg p-12 text-center">
                                    <Calendar className="text-gray-400 mx-auto mb-4" size={64} />
                                    <h3 className="text-xl font-semibold text-gray-900 mb-2">
                                        No hay eventos programados
                                    </h3>
                                    <p className="text-gray-600">Crea tu primer evento</p>
                                </div>
                            ) : (
                                events.map((event) => (
                                    <div key={event.$id} className="bg-white rounded-lg shadow p-6">
                                        <div className="flex items-start justify-between">
                                            <div className="flex-1">
                                                <h3 className="text-xl font-bold text-gray-900 mb-2">
                                                    {event.title}
                                                </h3>
                                                <p className="text-gray-600 text-sm mb-3">{event.description.substring(0, 150)}...</p>
                                                <div className="flex items-center gap-4 text-sm text-gray-500">
                                                    <span>
                                                        📅 {new Date(event.eventDate).toLocaleDateString('es-ES')}
                                                    </span>
                                                    <span>
                                                        📍 {event.location}
                                                    </span>
                                                    <span className={`px-2 py-1 rounded-full text-xs ${event.isActive
                                                        ? 'bg-green-100 text-green-700'
                                                        : 'bg-gray-100 text-gray-700'
                                                        }`}>
                                                        {event.isActive ? 'Activo' : 'Inactivo'}
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="flex gap-2 ml-6">
                                                <button
                                                    onClick={() => handleEditEvent(event)}
                                                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
                                                >
                                                    <Pencil size={16} />
                                                    Editar
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteEvent(event.$id)}
                                                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center gap-2"
                                                >
                                                    <Trash2 size={16} />
                                                    Eliminar
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                )}

                {/* Senior (Adulto Mayor) Tab */}
                {activeTab === 'senior' && (
                    <div className="space-y-4">
                        {/* Sub-tabs */}
                        <div className="bg-white rounded-lg shadow p-4">
                            <div className="flex gap-4 border-b">
                                <button
                                    onClick={() => setSeniorSubTab('activities')}
                                    className={`px-4 py-2 font-medium border-b-2 transition-colors ${seniorSubTab === 'activities'
                                        ? 'border-emerald-600 text-emerald-600'
                                        : 'border-transparent text-gray-600 hover:text-gray-900'
                                        }`}
                                >
                                    Actividades ({seniorActivities.length})
                                </button>
                                <button
                                    onClick={() => setSeniorSubTab('services')}
                                    className={`px-4 py-2 font-medium border-b-2 transition-colors ${seniorSubTab === 'services'
                                        ? 'border-emerald-600 text-emerald-600'
                                        : 'border-transparent text-gray-600 hover:text-gray-900'
                                        }`}
                                >
                                    Servicios ({vendors.filter(v => v.isSeniorFriendly).length})
                                </button>
                            </div>
                        </div>

                        {/* Activities Sub-tab */}
                        {seniorSubTab === 'activities' && (
                            <div className="bg-white rounded-lg p-6">
                                <div className="flex justify-between items-center mb-6">
                                    <h2 className="text-2xl font-bold text-gray-900">Actividades</h2>
                                    <button
                                        onClick={handleNewSeniorActivity}
                                        className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors flex items-center gap-2"
                                    >
                                        <Plus size={20} />
                                        Nueva Actividad
                                    </button>
                                </div>

                                {seniorActivities.length === 0 ? (
                                    <div className="text-center py-12">
                                        <Calendar className="mx-auto text-gray-400 mb-4" size={48} />
                                        <h3 className="text-lg font-semibold text-gray-900 mb-2">
                                            No hay actividades
                                        </h3>
                                        <p className="text-gray-600">
                                            Crea la primera actividad para adultos mayores
                                        </p>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {seniorActivities.map(activity => (
                                            <div key={activity.$id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                                                <div className="flex justify-between items-start mb-3">
                                                    <h3 className="font-bold text-lg text-gray-900">{activity.title}</h3>
                                                    <span className={`px-2 py-1 rounded text-xs font-semibold ${activity.isActive
                                                        ? 'bg-green-100 text-green-800'
                                                        : 'bg-gray-100 text-gray-800'
                                                        }`}>
                                                        {activity.isActive ? 'Activo' : 'Inactivo'}
                                                    </span>
                                                </div>
                                                <p className="text-gray-600 text-sm mb-3 line-clamp-2">{activity.description}</p>
                                                <div className="space-y-1 text-sm text-gray-500 mb-4">
                                                    <div className="flex items-center gap-2">
                                                        <Calendar size={14} />
                                                        {new Date(activity.activityDate).toLocaleDateString('es-ES', {
                                                            weekday: 'long',
                                                            year: 'numeric',
                                                            month: 'long',
                                                            day: 'numeric'
                                                        })}
                                                    </div>
                                                    {activity.location && (
                                                        <div className="flex items-center gap-2">
                                                            <span>📍</span>
                                                            {activity.location}
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => handleEditSeniorActivity(activity)}
                                                        className="flex-1 px-3 py-1.5 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors text-sm flex items-center justify-center gap-2"
                                                    >
                                                        <Pencil size={14} />
                                                        Editar
                                                    </button>
                                                    <button
                                                        onClick={() => handleDeleteSeniorActivity(activity.$id, activity.title)}
                                                        className="flex-1 px-3 py-1.5 bg-red-600 text-white rounded hover:bg-red-700 transition-colors text-sm flex items-center justify-center gap-2"
                                                    >
                                                        <Trash2 size={14} />
                                                        Eliminar
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Services Sub-tab */}
                        {seniorSubTab === 'services' && (
                            <div className="bg-white rounded-lg p-6">
                                <div className="mb-6">
                                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Servicios para Adultos Mayores</h2>
                                    <p className="text-gray-600">
                                        Marca los servicios que son aptos para adultos mayores. Estos aparecerán en la sección especial.
                                    </p>
                                </div>

                                <div className="space-y-3">
                                    {vendors.map(vendor => (
                                        <div
                                            key={vendor.$id}
                                            className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                                        >
                                            <div className="flex items-center gap-4 flex-1">
                                                {vendor.logo && (
                                                    <img
                                                        src={vendor.logo}
                                                        alt={vendor.name}
                                                        className="w-12 h-12 rounded-lg object-cover"
                                                    />
                                                )}
                                                <div>
                                                    <h3 className="font-semibold text-gray-900">{vendor.name}</h3>
                                                    <p className="text-sm text-gray-600 line-clamp-1">{vendor.description}</p>
                                                </div>
                                            </div>
                                            <label className="flex items-center gap-3 cursor-pointer">
                                                <span className="text-sm font-medium text-gray-700">
                                                    Apto para seniors
                                                </span>
                                                <input
                                                    type="checkbox"
                                                    checked={vendor.isSeniorFriendly || false}
                                                    onChange={() => handleToggleSeniorFriendly(vendor.$id, vendor.isSeniorFriendly || false)}
                                                    className="w-5 h-5 text-emerald-600 rounded focus:ring-emerald-500"
                                                />
                                            </label>
                                        </div>
                                    ))}
                                </div>

                                {vendors.length === 0 && (
                                    <div className="text-center py-12">
                                        <Store className="mx-auto text-gray-400 mb-4" size={48} />
                                        <h3 className="text-lg font-semibold text-gray-900 mb-2">
                                            No hay vendedores
                                        </h3>
                                        <p className="text-gray-600">
                                            Primero debes tener vendedores aprobados
                                        </p>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Advertisements Tab */}
            {activeTab === 'ads' && (
                <div className="space-y-4">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-2xl font-bold text-gray-900">
                            Solicitudes de Publicidad
                        </h2>
                    </div>

                    {pendingAds.length === 0 ? (
                        <div className="bg-white rounded-lg p-12 text-center shadow-lg">
                            <CheckCircle className="text-green-500 mx-auto mb-4" size={64} />
                            <h3 className="text-xl font-semibold text-gray-900 mb-2">
                                No hay solicitudes pendientes
                            </h3>
                            <p className="text-gray-600">Todas las solicitudes han sido procesadas</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {pendingAds.map((ad) => (
                                <div key={ad.$id} className="bg-white rounded-lg shadow-lg overflow-hidden">
                                    <div className="md:flex">
                                        {/* Image Preview */}
                                        <div className="md:w-1/3">
                                            <img
                                                src={ad.image}
                                                alt={ad.title}
                                                className="w-full h-48 md:h-full object-cover"
                                            />
                                        </div>
                                        {/* Details */}
                                        <div className="p-6 md:w-2/3">
                                            <div className="flex justify-between items-start mb-4">
                                                <div>
                                                    <h3 className="text-xl font-bold text-gray-900">
                                                        {ad.title}
                                                    </h3>
                                                    <p className="text-emerald-600 font-medium">
                                                        {ad.vendorName}
                                                    </p>
                                                </div>
                                                <span className="px-3 py-1 bg-amber-100 text-amber-700 rounded-full text-sm font-semibold">
                                                    Plan {ad.planType === 'basic' ? 'Básico' : ad.planType === 'standard' ? 'Estándar' : 'Premium'}
                                                </span>
                                            </div>

                                            {ad.description && (
                                                <p className="text-gray-600 mb-4">{ad.description}</p>
                                            )}

                                            <div className="flex gap-4 text-sm text-gray-500 mb-4">
                                                <span><strong>Duración:</strong> {ad.planDays} días</span>
                                                <span><strong>Precio:</strong> ${ad.price.toLocaleString()} COP</span>
                                                <span><strong>Fecha:</strong> {new Date(ad.requestedAt).toLocaleDateString()}</span>
                                            </div>

                                            {/* Actions */}
                                            <div className="flex gap-3">
                                                <button
                                                    onClick={() => handleApproveAd(ad.$id)}
                                                    disabled={processingId === ad.$id}
                                                    className="flex-1 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                                                >
                                                    {processingId === ad.$id ? (
                                                        <Loader2 className="animate-spin" size={18} />
                                                    ) : (
                                                        <CheckCircle size={18} />
                                                    )}
                                                    Aprobar
                                                </button>
                                                <button
                                                    onClick={() => handleRejectAd(ad.$id)}
                                                    disabled={processingId === ad.$id}
                                                    className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                                                >
                                                    <XCircle size={18} />
                                                    Rechazar
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* Rentals Tab */}
            {activeTab === 'rentals' && (
                <div className="space-y-4">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-2xl font-bold text-gray-900">
                            Solicitudes de Arriendos
                        </h2>
                    </div>

                    {pendingRentals.length === 0 ? (
                        <div className="bg-white rounded-lg p-12 text-center shadow-lg">
                            <CheckCircle className="text-green-500 mx-auto mb-4" size={64} />
                            <h3 className="text-xl font-semibold text-gray-900 mb-2">
                                No hay solicitudes pendientes
                            </h3>
                            <p className="text-gray-600">Todas las solicitudes han sido procesadas</p>
                        </div>
                    ) : (
                        <div className="grid md:grid-cols-2 gap-4">
                            {pendingRentals.map((rental) => (
                                <div key={rental.$id} className="bg-white rounded-lg shadow-lg overflow-hidden">
                                    {/* Image */}
                                    <div className="h-40 bg-gray-200">
                                        {rental.images && rental.images.length > 0 ? (
                                            <img
                                                src={rental.images[0]}
                                                alt={rental.title}
                                                className="w-full h-full object-cover"
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-gray-400">
                                                <Home size={48} />
                                            </div>
                                        )}
                                    </div>
                                    {/* Details */}
                                    <div className="p-5">
                                        <div className="flex justify-between items-start mb-3">
                                            <div>
                                                <h3 className="text-lg font-bold text-gray-900">{rental.title}</h3>
                                                <p className="text-blue-600 font-medium">{rental.userName}</p>
                                            </div>
                                            <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-semibold">
                                                {rental.propertyType === 'house' ? '🏠 Casa' :
                                                    rental.propertyType === 'apartment' ? '🏢 Apto' :
                                                        rental.propertyType === 'parking' ? '🅿️ Parq.' : '📦 Bodega'}
                                            </span>
                                        </div>

                                        <p className="text-gray-600 text-sm line-clamp-2 mb-3">{rental.description}</p>

                                        <div className="flex gap-3 text-sm text-gray-500 mb-4">
                                            <span><strong>Arriendo:</strong> ${rental.price.toLocaleString()}/mes</span>
                                            <span><strong>Publicación:</strong> ${rental.publicationPrice.toLocaleString()}</span>
                                        </div>

                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => handleApproveRental(rental.$id)}
                                                disabled={processingId === rental.$id}
                                                className="flex-1 px-3 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors flex items-center justify-center gap-1 disabled:opacity-50 text-sm"
                                            >
                                                {processingId === rental.$id ? (
                                                    <Loader2 className="animate-spin" size={16} />
                                                ) : (
                                                    <CheckCircle size={16} />
                                                )}
                                                Aprobar
                                            </button>
                                            <button
                                                onClick={() => handleRejectRental(rental.$id)}
                                                disabled={processingId === rental.$id}
                                                className="flex-1 px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center justify-center gap-1 disabled:opacity-50 text-sm"
                                            >
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* Classifieds Tab */}
            {activeTab === 'classifieds' && (
                <div className="space-y-4">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-2xl font-bold text-gray-900">
                            Solicitudes de Clasificados
                        </h2>
                    </div>

                    {pendingClassifieds.length === 0 ? (
                        <div className="bg-white rounded-lg p-12 text-center shadow-lg">
                            <CheckCircle className="text-green-500 mx-auto mb-4" size={64} />
                            <h3 className="text-xl font-semibold text-gray-900 mb-2">
                                No hay solicitudes pendientes
                            </h3>
                            <p className="text-gray-600">Todos los artículos han sido procesados</p>
                        </div>
                    ) : (
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {pendingClassifieds.map((item) => (
                                <div key={item.$id} className="bg-white rounded-lg shadow-lg overflow-hidden">
                                    <div className="h-36 bg-gray-200">
                                        {item.images && item.images.length > 0 ? (
                                            <img src={item.images[0]} alt={item.title} className="w-full h-full object-cover" />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-gray-400">
                                                <ShoppingBag size={40} />
                                            </div>
                                        )}
                                    </div>
                                    <div className="p-4">
                                        <div className="flex justify-between items-start mb-2">
                                            <h3 className="text-md font-bold text-gray-900 line-clamp-1">{item.title}</h3>
                                            <span className="px-2 py-0.5 bg-purple-100 text-purple-700 rounded-full text-xs">
                                                {item.category}
                                            </span>
                                        </div>
                                        <p className="text-purple-600 text-sm font-medium mb-1">{item.userName}</p>
                                        <p className="text-gray-500 text-xs line-clamp-2 mb-2">{item.description}</p>
                                        <div className="flex justify-between text-xs text-gray-500 mb-3">
                                            <span><strong>Precio:</strong> ${item.price.toLocaleString()}</span>
                                            <span><strong>Pub:</strong> ${item.publicationPrice.toLocaleString()}</span>
                                        </div>
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => handleApproveClassified(item.$id)}
                                                disabled={processingId === item.$id}
                                                className="flex-1 px-2 py-1.5 bg-emerald-600 text-white rounded text-xs hover:bg-emerald-700 flex items-center justify-center gap-1 disabled:opacity-50"
                                            >
                                                {processingId === item.$id ? <Loader2 className="animate-spin" size={12} /> : <CheckCircle size={12} />}
                                                Aprobar
                                            </button>
                                            <button
                                                onClick={() => handleRejectClassified(item.$id)}
                                                disabled={processingId === item.$id}
                                                className="flex-1 px-2 py-1.5 bg-red-600 text-white rounded text-xs hover:bg-red-700 flex items-center justify-center gap-1 disabled:opacity-50"
                                            >
                                                <XCircle size={12} />
                                                Rechazar
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* Jobs Tab */}
            {activeTab === 'jobs' && (
                <div className="space-y-4">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-2xl font-bold text-gray-900">
                            Solicitudes de Empleos
                        </h2>
                    </div>

                    {pendingJobs.length === 0 ? (
                        <div className="bg-white rounded-lg p-12 text-center shadow-lg">
                            <CheckCircle className="text-green-500 mx-auto mb-4" size={64} />
                            <h3 className="text-xl font-semibold text-gray-900 mb-2">
                                No hay solicitudes pendientes
                            </h3>
                            <p className="text-gray-600">Todos los empleos han sido procesados</p>
                        </div>
                    ) : (
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {pendingJobs.map((job) => (
                                <div key={job.$id} className="bg-white rounded-lg shadow-lg overflow-hidden">
                                    <div className="p-5 border-b border-gray-100">
                                        <div className="flex items-center gap-3 mb-2">
                                            {job.vendorImage ? (
                                                <img src={job.vendorImage} alt={job.vendorName} className="w-10 h-10 rounded-full object-cover" />
                                            ) : (
                                                <div className="w-10 h-10 rounded-full bg-teal-100 flex items-center justify-center">
                                                    <Briefcase className="text-teal-600" size={20} />
                                                </div>
                                            )}
                                            <div>
                                                <p className="font-semibold text-gray-900 text-sm">{job.vendorName}</p>
                                                <span className="text-xs px-2 py-0.5 bg-teal-100 text-teal-700 rounded-full">
                                                    {job.jobType === 'full_time' ? '⏰ Completo' :
                                                        job.jobType === 'part_time' ? '🕐 Medio' :
                                                            job.jobType === 'freelance' ? '💻 Freelance' :
                                                                job.jobType === 'temporary' ? '📅 Temporal' : '🎓 Pasantía'}
                                                </span>
                                            </div>
                                        </div>
                                        <h3 className="text-md font-bold text-gray-900 line-clamp-1">{job.title}</h3>
                                    </div>
                                    <div className="p-4">
                                        <p className="text-gray-500 text-xs line-clamp-2 mb-2">{job.description}</p>
                                        <div className="flex justify-between text-xs text-gray-500 mb-3">
                                            {job.salary && <span><strong>Salario:</strong> {job.salary}</span>}
                                            <span><strong>Pub:</strong> ${job.publicationPrice.toLocaleString()}</span>
                                        </div>
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => handleApproveJob(job.$id)}
                                                disabled={processingId === job.$id}
                                                className="flex-1 px-2 py-1.5 bg-emerald-600 text-white rounded text-xs hover:bg-emerald-700 flex items-center justify-center gap-1 disabled:opacity-50"
                                            >
                                                {processingId === job.$id ? <Loader2 className="animate-spin" size={12} /> : <CheckCircle size={12} />}
                                                Aprobar
                                            </button>
                                            <button
                                                onClick={() => handleRejectJob(job.$id)}
                                                disabled={processingId === job.$id}
                                                className="flex-1 px-2 py-1.5 bg-red-600 text-white rounded text-xs hover:bg-red-700 flex items-center justify-center gap-1 disabled:opacity-50"
                                            >
                                                <XCircle size={12} />
                                                Rechazar
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* Drivers Tab */}
            {activeTab === 'drivers' && (
                <div className="space-y-4">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-2xl font-bold text-gray-900">
                            Solicitudes de Conductores
                        </h2>
                    </div>

                    {pendingDrivers.length === 0 ? (
                        <div className="bg-white rounded-lg p-12 text-center shadow-lg">
                            <CheckCircle className="text-green-500 mx-auto mb-4" size={64} />
                            <h3 className="text-xl font-semibold text-gray-900 mb-2">
                                No hay solicitudes pendientes
                            </h3>
                            <p className="text-gray-600">Todos los conductores han sido procesados</p>
                        </div>
                    ) : (
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {pendingDrivers.map((driver) => (
                                <div key={driver.$id} className="bg-white rounded-lg shadow-lg overflow-hidden">
                                    <div className="p-5 bg-gradient-to-r from-blue-600 to-cyan-600 text-white">
                                        <div className="flex items-center gap-3 mb-2">
                                            <div className="w-12 h-12 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                                                <Car size={24} />
                                            </div>
                                            <div>
                                                <h3 className="font-bold text-lg">{driver.userName}</h3>
                                                <p className="text-sm text-blue-100">{driver.phone}</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="p-4 space-y-2">
                                        <div className="bg-blue-50 p-3 rounded-lg">
                                            <p className="text-sm text-gray-700">
                                                <strong>Vehículo:</strong> {driver.vehicleModel}
                                            </p>
                                            <p className="text-sm text-gray-700">
                                                <strong>Placa:</strong> {driver.vehiclePlate}
                                            </p>
                                            <p className="text-sm text-gray-700">
                                                <strong>Color:</strong> {driver.vehicleColor}
                                            </p>
                                            <p className="text-sm text-gray-700">
                                                <strong>Plazas:</strong> {driver.totalSeats}
                                            </p>
                                        </div>
                                        {driver.regularSchedule && (
                                            <div className="text-xs text-gray-600 bg-gray-50 p-2 rounded">
                                                <strong>Horario:</strong> {driver.regularSchedule}
                                            </div>
                                        )}
                                        <div className="flex gap-2 pt-2">
                                            <button
                                                onClick={() => handleApproveDriver(driver.$id)}
                                                disabled={processingId === driver.$id}
                                                className="flex-1 px-2 py-2 bg-emerald-600 text-white rounded text-sm hover:bg-emerald-700 flex items-center justify-center gap-1 disabled:opacity-50"
                                            >
                                                {processingId === driver.$id ? <Loader2 className="animate-spin" size={14} /> : <CheckCircle size={14} />}
                                                Aprobar
                                            </button>
                                            <button
                                                onClick={() => handleRejectDriver(driver.$id)}
                                                disabled={processingId === driver.$id}
                                                className="flex-1 px-2 py-2 bg-red-600 text-white rounded text-sm hover:bg-red-700 flex items-center justify-center gap-1 disabled:opacity-50"
                                            >
                                                <XCircle size={14} />
                                                Rechazar
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* News Form Modal */}
            {showNewsModal && (
                <NewsFormModal
                    onClose={() => {
                        setShowNewsModal(false);
                        setEditingNews(undefined);
                    }}
                    onSuccess={handleNewsSuccess}
                    editingNews={editingNews}
                />
            )}

            {/* Event Form Modal */}
            {showEventModal && (
                <EventFormModal
                    onClose={() => {
                        setShowEventModal(false);
                        setEditingEvent(undefined);
                    }}
                    onSuccess={handleEventSuccess}
                    editingEvent={editingEvent}
                />
            )}

            {/* Vendor Edit Modal */}
            {showVendorModal && editingVendor && (
                <VendorEditModal
                    vendor={editingVendor}
                    onClose={() => {
                        setShowVendorModal(false);
                        setEditingVendor(undefined);
                    }}
                    onSave={(updates) => handleSaveVendor(editingVendor.$id, updates)}
                />
            )}

            {/* Senior Activity Form Modal */}
            {showSeniorActivityModal && (
                <SeniorActivityFormModal
                    activity={editingSeniorActivity}
                    onClose={() => {
                        setShowSeniorActivityModal(false);
                        setEditingSeniorActivity(undefined);
                    }}
                    onSave={handleSaveSeniorActivity}
                />
            )}
        </div>

    );
}
