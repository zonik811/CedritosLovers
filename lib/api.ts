import { databases, storage, DATABASE_ID, COLLECTION_IDS, BUCKET_ID } from './appwrite';
import { ID, Query } from 'appwrite';
import type {
    Vendor,
    Category,
    Subcategory,
    Review,
    News,
    Event,
    BusRoute,
    VendorRequest,
    SeniorActivity
} from './types';

// Categories
export async function getCategories() {
    const response = await databases.listDocuments(
        DATABASE_ID,
        COLLECTION_IDS.CATEGORIES,
        [Query.orderAsc('order')]
    );
    return response.documents as unknown as Category[];
}

// Subcategories
export async function getSubcategoriesByCategory(categoryId: string) {
    const response = await databases.listDocuments(
        DATABASE_ID,
        COLLECTION_IDS.SUBCATEGORIES,
        [Query.equal('categoryId', categoryId)]
    );
    // @ts-expect-error - Appwrite types don't match our custom types
    return response.documents as Subcategory[];
}

// Vendors
export async function getVendors(filters?: {
    categoryId?: string;
    subcategoryId?: string;
    status?: string;
}) {
    const queries = [Query.equal('isActive', true)];

    if (filters?.categoryId) {
        queries.push(Query.equal('categoryId', filters.categoryId));
    }
    if (filters?.subcategoryId) {
        queries.push(Query.equal('subcategoryId', filters.subcategoryId));
    }
    if (filters?.status) {
        queries.push(Query.equal('status', filters.status));
    } else {
        queries.push(Query.equal('status', 'approved'));
    }

    const response = await databases.listDocuments(
        DATABASE_ID,
        COLLECTION_IDS.VENDORS,
        queries
    );
    return response.documents as unknown as Vendor[];
}

export async function getVendorById(vendorId: string) {
    const response = await databases.getDocument(
        DATABASE_ID,
        COLLECTION_IDS.VENDORS,
        vendorId
    );
    return response as unknown as Vendor;
}

export async function createVendor(data: Omit<Vendor, '$id' | '$createdAt' | '$updatedAt' | 'averageRating' | 'totalReviews'>) {
    const response = await databases.createDocument(
        DATABASE_ID,
        COLLECTION_IDS.VENDORS,
        ID.unique(),
        {
            ...data,
            averageRating: 0,
            totalReviews: 0,
        }
    );
    return response as unknown as Vendor;
}

export async function updateVendor(vendorId: string, data: Partial<Vendor>) {
    const response = await databases.updateDocument(
        DATABASE_ID,
        COLLECTION_IDS.VENDORS,
        vendorId,
        data
    );
    return response as unknown as Vendor;
}

export async function getVendorByUserId(userId: string) {
    const response = await databases.listDocuments(
        DATABASE_ID,
        COLLECTION_IDS.VENDORS,
        [Query.equal('userId', userId), Query.limit(1)]
    );
    return response.documents.length > 0
        ? (response.documents[0] as unknown as Vendor)
        : null;
}

export async function getVendorsByUserId(userId: string): Promise<Vendor[]> {
    const response = await databases.listDocuments(
        DATABASE_ID,
        COLLECTION_IDS.VENDORS,
        [Query.equal('userId', userId)]
    );
    return response.documents as unknown as Vendor[];
}

export async function deleteVendor(vendorId: string) {
    await databases.deleteDocument(
        DATABASE_ID,
        COLLECTION_IDS.VENDORS,
        vendorId
    );
}

export async function toggleVendorStatus(vendorId: string, isActive: boolean) {
    const response = await databases.updateDocument(
        DATABASE_ID,
        COLLECTION_IDS.VENDORS,
        vendorId,
        { isActive }
    );
    return response as unknown as Vendor;
}

export async function getAllVendors() {
    const response = await databases.listDocuments(
        DATABASE_ID,
        COLLECTION_IDS.VENDORS,
        [Query.limit(100), Query.orderDesc('$createdAt')]
    );
    return response.documents as unknown as Vendor[];
}

// Reviews
export async function getVendorReviews(vendorId: string) {
    const response = await databases.listDocuments(
        DATABASE_ID,
        COLLECTION_IDS.REVIEWS,
        [Query.equal('vendorId', vendorId), Query.orderDesc('$createdAt')]
    );
    return response.documents as unknown as Review[];
}

export async function createReview(data: Omit<Review, '$id' | '$createdAt' | '$updatedAt'>) {
    // Create review
    const response = await databases.createDocument(
        DATABASE_ID,
        COLLECTION_IDS.REVIEWS,
        ID.unique(),
        data
    );

    // Update vendor rating
    await updateVendorRating(data.vendorId);

    return response as unknown as Review;
}

async function updateVendorRating(vendorId: string) {
    const reviews = await getVendorReviews(vendorId);
    const totalReviews = reviews.length;
    const averageRating = totalReviews > 0
        ? reviews.reduce((sum, review) => sum + review.rating, 0) / totalReviews
        : 0;

    await updateVendor(vendorId, {
        averageRating: Math.round(averageRating * 10) / 10,
        totalReviews,
    });
}

// News
export async function getNews(limit = 10) {
    const response = await databases.listDocuments(
        DATABASE_ID,
        COLLECTION_IDS.NEWS,
        [
            Query.equal('isPublished', true),
            Query.orderDesc('publishedAt'),
            Query.limit(limit),
        ]
    );
    return response.documents as unknown as News[];
}

export async function getNewsById(newsId: string) {
    const response = await databases.getDocument(
        DATABASE_ID,
        COLLECTION_IDS.NEWS,
        newsId
    );
    return response as unknown as News;
}

export async function createNews(data: Omit<News, '$id' | '$createdAt'>) {
    const response = await databases.createDocument(
        DATABASE_ID,
        COLLECTION_IDS.NEWS,
        ID.unique(),
        data
    );
    return response as unknown as News;
}

// Events
export async function getUpcomingEvents() {
    const response = await databases.listDocuments(
        DATABASE_ID,
        COLLECTION_IDS.EVENTS,
        [
            Query.equal('isActive', true),
            Query.greaterThanEqual('eventDate', new Date().toISOString()),
            Query.orderAsc('eventDate'),
        ]
    );
    return response.documents as unknown as Event[];
}

export async function createEvent(data: Omit<Event, '$id' | '$createdAt'>) {
    const response = await databases.createDocument(
        DATABASE_ID,
        COLLECTION_IDS.EVENTS,
        ID.unique(),
        data
    );
    return response as unknown as Event;
}

// Bus Routes
export async function getBusRoutes() {
    const response = await databases.listDocuments(
        DATABASE_ID,
        COLLECTION_IDS.BUS_ROUTES,
        [Query.equal('isActive', true), Query.orderAsc('order')]
    );
    return response.documents as unknown as BusRoute[];
}

// Vendor Requests
export async function createVendorRequest(data: Omit<VendorRequest, '$id' | 'status' | 'submittedAt'>) {
    const response = await databases.createDocument(
        DATABASE_ID,
        COLLECTION_IDS.VENDOR_REQUESTS,
        ID.unique(),
        {
            ...data,
            status: 'pending',
            submittedAt: new Date().toISOString(),
        }
    );
    return response as unknown as VendorRequest;
}

export async function getPendingVendorRequests() {
    const response = await databases.listDocuments(
        DATABASE_ID,
        COLLECTION_IDS.VENDOR_REQUESTS,
        [Query.equal('status', 'pending'), Query.orderDesc('submittedAt')]
    );
    return response.documents as unknown as VendorRequest[];
}

export async function updateVendorRequestStatus(
    requestId: string,
    status: 'approved' | 'rejected',
    adminId: string,
    adminNotes?: string
) {
    const response = await databases.updateDocument(
        DATABASE_ID,
        COLLECTION_IDS.VENDOR_REQUESTS,
        requestId,
        {
            status,
            reviewedAt: new Date().toISOString(),
            reviewedBy: adminId,
            adminNotes,
        }
    );
    return response as unknown as VendorRequest;
}

// Storage
export async function uploadImage(file: File) {
    const response = await storage.createFile(
        BUCKET_ID,
        ID.unique(),
        file
    );
    return response.$id;
}

export function getImageUrl(fileId: string) {
    const endpoint = process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT || 'https://cloud.appwrite.io/v1';
    // Remove /v1 suffix if present for constructing storage URL
    const baseUrl = endpoint.replace(/\/v1$/, '');
    return `${baseUrl}/v1/storage/buckets/${BUCKET_ID}/files/${fileId}/view?project=${process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID}`;
}

// ========== SENIOR ACTIVITIES ==========

export async function getSeniorActivities() {
    const response = await databases.listDocuments(
        DATABASE_ID,
        COLLECTION_IDS.SENIOR_ACTIVITIES,
        [Query.equal('isActive', true), Query.orderDesc('activityDate'), Query.limit(50)]
    );
    return response.documents as unknown as SeniorActivity[];
}

export async function getAllSeniorActivities() {
    const response = await databases.listDocuments(
        DATABASE_ID,
        COLLECTION_IDS.SENIOR_ACTIVITIES,
        [Query.orderDesc('activityDate'), Query.limit(100)]
    );
    return response.documents as unknown as SeniorActivity[];
}

export async function getSeniorActivityById(activityId: string) {
    const response = await databases.getDocument(
        DATABASE_ID,
        COLLECTION_IDS.SENIOR_ACTIVITIES,
        activityId
    );
    return response as unknown as SeniorActivity;
}

export async function createSeniorActivity(data: Omit<SeniorActivity, '$id' | '$createdAt' | '$updatedAt'>) {
    const response = await databases.createDocument(
        DATABASE_ID,
        COLLECTION_IDS.SENIOR_ACTIVITIES,
        ID.unique(),
        data
    );
    return response as unknown as SeniorActivity;
}

export async function updateSeniorActivity(activityId: string, data: Partial<SeniorActivity>) {
    const response = await databases.updateDocument(
        DATABASE_ID,
        COLLECTION_IDS.SENIOR_ACTIVITIES,
        activityId,
        data
    );
    return response as unknown as SeniorActivity;
}

export async function deleteSeniorActivity(activityId: string) {
    await databases.deleteDocument(
        DATABASE_ID,
        COLLECTION_IDS.SENIOR_ACTIVITIES,
        activityId
    );
}

// ========== SENIOR-FRIENDLY VENDORS ==========

export async function getSeniorFriendlyVendors() {
    const response = await databases.listDocuments(
        DATABASE_ID,
        COLLECTION_IDS.VENDORS,
        [
            Query.equal('isActive', true),
            Query.equal('isSeniorFriendly', true),
            Query.equal('status', 'approved'),
            Query.limit(100)
        ]
    );
    return response.documents as unknown as Vendor[];
}
