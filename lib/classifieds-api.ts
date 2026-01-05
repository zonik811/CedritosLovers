import { databases, DATABASE_ID, COLLECTION_IDS } from './appwrite';
import { Query, ID } from 'appwrite';
import type { Classified, ClassifiedCategory, AdPlanType } from './types';

/**
 * Get all active classifieds (for public listing)
 */
export async function getActiveClassifieds(category?: ClassifiedCategory): Promise<Classified[]> {
    try {
        const now = new Date().toISOString();
        const queries = [
            Query.equal('status', 'approved'),
            Query.greaterThan('endDate', now),
            Query.orderDesc('$createdAt'),
            Query.limit(50)
        ];

        if (category) {
            queries.push(Query.equal('category', category));
        }

        const response = await databases.listDocuments(
            DATABASE_ID,
            COLLECTION_IDS.CLASSIFIEDS,
            queries
        );
        return response.documents as unknown as Classified[];
    } catch (error) {
        console.error('Error fetching active classifieds:', error);
        return [];
    }
}

/**
 * Get classifieds for a specific user
 */
export async function getUserClassifieds(userId: string): Promise<Classified[]> {
    try {
        const response = await databases.listDocuments(
            DATABASE_ID,
            COLLECTION_IDS.CLASSIFIEDS,
            [
                Query.equal('userId', userId),
                Query.orderDesc('requestedAt'),
                Query.limit(20)
            ]
        );
        return response.documents as unknown as Classified[];
    } catch (error) {
        console.error('Error fetching user classifieds:', error);
        return [];
    }
}

/**
 * Create a new classified request
 */
export async function createClassifiedRequest(data: {
    userId: string;
    userName: string;
    userPhone: string;
    category: ClassifiedCategory;
    title: string;
    description: string;
    price: number;
    condition: string;
    images: string[];
    externalUrl?: string;
    planType: AdPlanType;
    planDays: number;
    publicationPrice: number;
}): Promise<Classified> {
    const doc = await databases.createDocument(
        DATABASE_ID,
        COLLECTION_IDS.CLASSIFIEDS,
        ID.unique(),
        {
            ...data,
            status: 'pending',
            requestedAt: new Date().toISOString(),
        }
    );
    return doc as unknown as Classified;
}

/**
 * Get pending classified requests (for admin)
 */
export async function getPendingClassifieds(): Promise<Classified[]> {
    try {
        const response = await databases.listDocuments(
            DATABASE_ID,
            COLLECTION_IDS.CLASSIFIEDS,
            [
                Query.equal('status', 'pending'),
                Query.orderAsc('requestedAt'),
                Query.limit(50)
            ]
        );
        return response.documents as unknown as Classified[];
    } catch (error) {
        console.error('Error fetching pending classifieds:', error);
        return [];
    }
}

/**
 * Approve a classified
 */
export async function approveClassified(classifiedId: string, adminId: string): Promise<Classified> {
    const startDate = new Date();

    const classified = await databases.getDocument(
        DATABASE_ID,
        COLLECTION_IDS.CLASSIFIEDS,
        classifiedId
    ) as unknown as Classified;

    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + classified.planDays);

    const updated = await databases.updateDocument(
        DATABASE_ID,
        COLLECTION_IDS.CLASSIFIEDS,
        classifiedId,
        {
            status: 'approved',
            startDate: startDate.toISOString(),
            endDate: endDate.toISOString(),
            approvedBy: adminId,
        }
    );
    return updated as unknown as Classified;
}

/**
 * Reject a classified
 */
export async function rejectClassified(classifiedId: string, adminId: string): Promise<Classified> {
    const updated = await databases.updateDocument(
        DATABASE_ID,
        COLLECTION_IDS.CLASSIFIEDS,
        classifiedId,
        {
            status: 'rejected',
            approvedBy: adminId,
        }
    );
    return updated as unknown as Classified;
}

/**
 * Mark classified as sold
 */
export async function markClassifiedAsSold(classifiedId: string): Promise<Classified> {
    const updated = await databases.updateDocument(
        DATABASE_ID,
        COLLECTION_IDS.CLASSIFIEDS,
        classifiedId,
        { status: 'sold' }
    );
    return updated as unknown as Classified;
}
