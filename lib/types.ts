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
