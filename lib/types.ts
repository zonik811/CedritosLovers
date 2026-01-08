// TypeScript types matching Appwrite database schema

export type UserRole = 'client' | 'entrepreneur' | 'admin' | 'senior_coordinator';

export interface UserProfile {
    $id: string;
    userId: string;
    displayName: string;
    role: UserRole;
    phone?: string;
    avatar?: string;
    $createdAt: string;
    $updatedAt: string;
}

export interface Category {
    $id: string;
    name: string;
    slug: string;
    icon?: string;
    description?: string;
    order: number;
}

export interface Subcategory {
    $id: string;
    categoryId: string;
    name: string;
    slug: string;
    icon?: string;
    order: number;
}

export type ContactType = 'whatsapp' | 'digital_catalog' | 'both';
export type VendorStatus = 'pending' | 'approved' | 'rejected';

export interface Vendor {
    $id: string;
    userId: string;
    name: string;
    description: string;
    categoryId: string;
    subcategoryId: string;
    contactType: ContactType;
    whatsappNumber?: string;
    catalogUrl?: string;
    logo?: string;
    coverImage?: string;
    hours?: string;
    address?: string;
    isActive: boolean;
    averageRating: number;
    totalReviews: number;
    status: VendorStatus;
    isSeniorFriendly?: boolean;
    $createdAt: string;
    $updatedAt: string;
}

export interface ReviewCriteria {
    quality: number;
    service: number;
    price: number;
    delivery?: number;
}

export interface Review {
    $id: string;
    vendorId: string;
    userId: string;
    rating: number;
    criteria: string; // JSON string of ReviewCriteria
    comment?: string;
    $createdAt: string;
    $updatedAt: string;
}

export interface News {
    $id: string;
    title: string;
    content: string;
    excerpt: string;
    image?: string;
    authorId: string;
    publishedAt: string;
    isPublished: boolean;
    $createdAt: string;
}

export interface Event {
    $id: string;
    title: string;
    description: string;
    location: string;
    eventDate: string;
    endDate?: string;
    image?: string;
    organizerId: string;
    category?: string;
    isActive: boolean;
    $createdAt: string;
}

export interface BusRoute {
    $id: string;
    routeName: string;
    description: string;
    schedule: string;
    stops: string[];
    mapImage?: string;
    order: number;
    isActive: boolean;
}

export interface VendorRequest {
    $id: string;
    userId: string;
    businessName: string;
    categoryId: string;
    subcategoryId: string;
    description: string;
    contactType: ContactType;
    whatsappNumber?: string;
    catalogUrl?: string;
    email: string;
    logo?: string;
    coverImage?: string;
    status: VendorStatus;
    adminNotes?: string;
    submittedAt: string;
    reviewedAt?: string;
    reviewedBy?: string;
}

export interface SeniorActivity {
    $id: string;
    title: string;
    description: string;
    activityDate: string;
    location?: string;
    responsibleName?: string;
    contactInfo?: string;
    image?: string;
    isActive: boolean;
    createdBy: string;
    $createdAt: string;
    $updatedAt: string;
}

// Vendor Extended Info Types
export interface VendorScheduleDay {
    open: string;      // "09:00"
    close: string;     // "18:00"
    closed: boolean;   // true si está cerrado ese día
}

export interface VendorSchedule {
    monday: VendorScheduleDay;
    tuesday: VendorScheduleDay;
    wednesday: VendorScheduleDay;
    thursday: VendorScheduleDay;
    friday: VendorScheduleDay;
    saturday: VendorScheduleDay;
    sunday: VendorScheduleDay;
}

export interface VendorExtendedInfo {
    $id: string;
    vendorId: string;
    hasDelivery: boolean;
    deliveryFee?: number;
    minDeliveryAmount?: number;
    schedule: string; // JSON string de VendorSchedule
    specialHours?: string;
    updated: string;
    $createdAt: string;
    $updatedAt: string;
}

export interface Favorite {
    $id: string;
    userId: string;
    vendorId: string;
    $createdAt: string;
}

export type AdPlanType = 'basic' | 'standard' | 'premium';
export type AdStatus = 'pending' | 'approved' | 'rejected' | 'expired';

export interface Advertisement {
    $id: string;
    vendorId: string;
    vendorName: string;
    image: string;
    title: string;
    description?: string;
    planType: AdPlanType;
    planDays: number;
    price: number;
    status: AdStatus;
    startDate?: string;
    endDate?: string;
    requestedAt: string;
    approvedBy?: string;
    $createdAt: string;
    $updatedAt: string;
}

export const AD_PLANS = {
    basic: { name: 'Básico', days: 7, price: 15000 },
    standard: { name: 'Estándar', days: 15, price: 25000 },
    premium: { name: 'Premium', days: 30, price: 40000 },
} as const;

// Rentals
export type RentalPropertyType = 'house' | 'apartment' | 'parking' | 'storage';
export type RentalStatus = 'pending' | 'approved' | 'rejected' | 'expired';

export const RENTAL_PROPERTY_TYPES = {
    house: { name: 'Casa', icon: '🏠' },
    apartment: { name: 'Apartamento', icon: '🏢' },
    parking: { name: 'Parqueadero', icon: '🅿️' },
    storage: { name: 'Bodega', icon: '📦' },
} as const;

export interface Rental {
    $id: string;
    userId: string;
    userName: string;
    userPhone: string;
    propertyType: RentalPropertyType;
    title: string;
    description: string;
    price: number;
    address?: string;
    images: string[];
    externalUrl?: string;
    planType: AdPlanType;
    planDays: number;
    publicationPrice: number;
    status: RentalStatus;
    startDate?: string;
    endDate?: string;
    requestedAt: string;
    approvedBy?: string;
    $createdAt: string;
    $updatedAt: string;
}

// Classifieds
export type ClassifiedCategory = 'electronics' | 'furniture' | 'clothing' | 'vehicles' | 'home' | 'sports' | 'other';
export type ClassifiedCondition = 'new' | 'like_new' | 'good' | 'fair';
export type ClassifiedStatus = 'pending' | 'approved' | 'rejected' | 'expired' | 'sold';

export const CLASSIFIED_CATEGORIES = {
    electronics: { name: 'Electrónicos', icon: '📱' },
    furniture: { name: 'Muebles', icon: '🛋️' },
    clothing: { name: 'Ropa', icon: '👕' },
    vehicles: { name: 'Vehículos', icon: '🚗' },
    home: { name: 'Hogar', icon: '🏠' },
    sports: { name: 'Deportes', icon: '⚽' },
    other: { name: 'Otros', icon: '📦' },
} as const;

export const CLASSIFIED_CONDITIONS = {
    new: { name: 'Nuevo', color: 'emerald' },
    like_new: { name: 'Como nuevo', color: 'blue' },
    good: { name: 'Buen estado', color: 'amber' },
    fair: { name: 'Regular', color: 'gray' },
} as const;

export interface Classified {
    $id: string;
    userId: string;
    userName: string;
    userPhone: string;
    category: ClassifiedCategory;
    title: string;
    description: string;
    price: number;
    condition: ClassifiedCondition;
    images: string[];
    externalUrl?: string;
    planType: AdPlanType;
    planDays: number;
    publicationPrice: number;
    status: ClassifiedStatus;
    startDate?: string;
    endDate?: string;
    requestedAt: string;
    approvedBy?: string;
    $createdAt: string;
    $updatedAt: string;
}

// Jobs
export type JobType = 'full_time' | 'part_time' | 'freelance' | 'temporary' | 'internship';
export type JobStatus = 'pending' | 'approved' | 'rejected' | 'expired';

export const JOB_TYPES = {
    full_time: { name: 'Tiempo completo', icon: '⏰' },
    part_time: { name: 'Medio tiempo', icon: '🕐' },
    freelance: { name: 'Freelance', icon: '💻' },
    temporary: { name: 'Temporal', icon: '📅' },
    internship: { name: 'Pasantía', icon: '🎓' },
} as const;

export const JOB_PLANS = {
    basic: { name: 'Básico', days: 7, price: 8000 },
    standard: { name: 'Estándar', days: 15, price: 12000 },
    premium: { name: 'Premium', days: 30, price: 20000 },
} as const;

export interface Job {
    $id: string;
    vendorId: string;
    vendorName: string;
    vendorImage?: string;
    title: string;
    description: string;
    jobType: JobType;
    salary?: string;
    location?: string;
    requirements?: string;
    contactPhone: string;
    contactEmail?: string;
    planType: AdPlanType;
    planDays: number;
    publicationPrice: number;
    status: JobStatus;
    startDate?: string;
    endDate?: string;
    requestedAt: string;
    approvedBy?: string;
    $createdAt: string;
    $updatedAt: string;
}

// Shared Rides / Carro Compartido
export type DriverStatus = 'pending' | 'approved' | 'rejected';
export type RideStatus = 'active' | 'full' | 'completed' | 'cancelled';

export interface Driver {
    $id: string;
    userId: string;
    userName: string;
    phone: string;
    vehiclePlate: string;
    vehicleModel: string;
    vehicleColor: string;
    totalSeats: number;
    regularSchedule?: string;
    status: DriverStatus;
    approvedBy?: string;
    requestedAt: string;
    $createdAt: string;
    $updatedAt: string;
}

export interface SharedRide {
    $id: string;
    driverId: string;
    driverName: string;
    driverPhone: string;
    vehiclePlate: string;
    vehicleModel: string;
    vehicleColor: string;
    date: string;
    departureTime: string;
    returnTime?: string;
    route: string;
    totalSeats: number;
    availableSeats: number;
    reservations: string[];
    status: RideStatus;
    createdAt: string;
    $createdAt: string;
    $updatedAt: string;
}
