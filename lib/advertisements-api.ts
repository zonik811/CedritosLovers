import { databases, DATABASE_ID, COLLECTION_IDS } from './appwrite';
import { Query, ID } from 'appwrite';
import type { Advertisement, AdPlanType, AdStatus } from './types';

/**
 * Get all active advertisements (for homepage carousel)
 */
export async function getActiveAdvertisements(): Promise<Advertisement[]> {
    try {
        const now = new Date().toISOString();
        const response = await databases.listDocuments(
            DATABASE_ID,
            COLLECTION_IDS.ADVERTISEMENTS,
            [
                Query.equal('status', 'approved'),
                Query.greaterThan('endDate', now),
                Query.orderDesc('$createdAt'),
                Query.limit(10)
            ]
        );
        return response.documents as unknown as Advertisement[];
    } catch (error) {
        console.error('Error fetching active advertisements:', error);
        return [];
    }
}

/**
 * Get advertisements for a specific vendor
 */
export async function getVendorAdvertisements(vendorId: string): Promise<Advertisement[]> {
    try {
        const response = await databases.listDocuments(
            DATABASE_ID,
            COLLECTION_IDS.ADVERTISEMENTS,
            [
                Query.equal('vendorId', vendorId),
                Query.orderDesc('requestedAt'),
                Query.limit(20)
            ]
        );
        return response.documents as unknown as Advertisement[];
    } catch (error) {
        console.error('Error fetching vendor advertisements:', error);
        return [];
    }
}

/**
 * Create a new advertisement request
 */
export async function createAdvertisementRequest(data: {
    vendorId: string;
    vendorName: string;
    image: string;
    title: string;
    description?: string;
    planType: AdPlanType;
    planDays: number;
    price: number;
}): Promise<Advertisement> {
    const doc = await databases.createDocument(
        DATABASE_ID,
        COLLECTION_IDS.ADVERTISEMENTS,
        ID.unique(),
        {
            ...data,
            status: 'pending',
            requestedAt: new Date().toISOString(),
        }
    );
    return doc as unknown as Advertisement;
}

/**
 * Get pending advertisement requests (for admin)
 */
export async function getPendingAdvertisements(): Promise<Advertisement[]> {
    try {
        const response = await databases.listDocuments(
            DATABASE_ID,
            COLLECTION_IDS.ADVERTISEMENTS,
            [
                Query.equal('status', 'pending'),
                Query.orderAsc('requestedAt'),
                Query.limit(50)
            ]
        );
        return response.documents as unknown as Advertisement[];
    } catch (error) {
        console.error('Error fetching pending advertisements:', error);
        return [];
    }
}

/**
 * Approve an advertisement
 */
export async function approveAdvertisement(adId: string, adminId: string): Promise<Advertisement> {
    const startDate = new Date();

    // Get the ad to know the plan days
    const ad = await databases.getDocument(
        DATABASE_ID,
        COLLECTION_IDS.ADVERTISEMENTS,
        adId
    ) as unknown as Advertisement;

    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + ad.planDays);

    const updated = await databases.updateDocument(
        DATABASE_ID,
        COLLECTION_IDS.ADVERTISEMENTS,
        adId,
        {
            status: 'approved',
            startDate: startDate.toISOString(),
            endDate: endDate.toISOString(),
            approvedBy: adminId,
        }
    );
    return updated as unknown as Advertisement;
}

/**
 * Reject an advertisement
 */
export async function rejectAdvertisement(adId: string, adminId: string): Promise<Advertisement> {
    const updated = await databases.updateDocument(
        DATABASE_ID,
        COLLECTION_IDS.ADVERTISEMENTS,
        adId,
        {
            status: 'rejected',
            approvedBy: adminId,
        }
    );
    return updated as unknown as Advertisement;
}

/**
 * Delete an advertisement
 */
export async function deleteAdvertisement(adId: string): Promise<void> {
    await databases.deleteDocument(
        DATABASE_ID,
        COLLECTION_IDS.ADVERTISEMENTS,
        adId
    );
}

/**
 * Get all advertisements (for admin)
 */
export async function getAllAdvertisements(): Promise<Advertisement[]> {
    try {
        const response = await databases.listDocuments(
            DATABASE_ID,
            COLLECTION_IDS.ADVERTISEMENTS,
            [
                Query.orderDesc('requestedAt'),
                Query.limit(100)
            ]
        );
        return response.documents as unknown as Advertisement[];
    } catch (error) {
        console.error('Error fetching all advertisements:', error);
        return [];
    }
}
