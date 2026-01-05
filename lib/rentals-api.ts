import { databases, DATABASE_ID, COLLECTION_IDS } from './appwrite';
import { Query, ID } from 'appwrite';
import type { Rental, RentalPropertyType, AdPlanType } from './types';

/**
 * Get all active rentals (for public listing)
 */
export async function getActiveRentals(propertyType?: RentalPropertyType): Promise<Rental[]> {
    try {
        const now = new Date().toISOString();
        const queries = [
            Query.equal('status', 'approved'),
            Query.greaterThan('endDate', now),
            Query.orderDesc('$createdAt'),
            Query.limit(50)
        ];

        if (propertyType) {
            queries.push(Query.equal('propertyType', propertyType));
        }

        const response = await databases.listDocuments(
            DATABASE_ID,
            COLLECTION_IDS.RENTALS,
            queries
        );
        return response.documents as unknown as Rental[];
    } catch (error) {
        console.error('Error fetching active rentals:', error);
        return [];
    }
}

/**
 * Get rentals for a specific user
 */
export async function getUserRentals(userId: string): Promise<Rental[]> {
    try {
        const response = await databases.listDocuments(
            DATABASE_ID,
            COLLECTION_IDS.RENTALS,
            [
                Query.equal('userId', userId),
                Query.orderDesc('requestedAt'),
                Query.limit(20)
            ]
        );
        return response.documents as unknown as Rental[];
    } catch (error) {
        console.error('Error fetching user rentals:', error);
        return [];
    }
}

/**
 * Create a new rental request
 */
export async function createRentalRequest(data: {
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
}): Promise<Rental> {
    const doc = await databases.createDocument(
        DATABASE_ID,
        COLLECTION_IDS.RENTALS,
        ID.unique(),
        {
            ...data,
            status: 'pending',
            requestedAt: new Date().toISOString(),
        }
    );
    return doc as unknown as Rental;
}

/**
 * Get pending rental requests (for admin)
 */
export async function getPendingRentals(): Promise<Rental[]> {
    try {
        const response = await databases.listDocuments(
            DATABASE_ID,
            COLLECTION_IDS.RENTALS,
            [
                Query.equal('status', 'pending'),
                Query.orderAsc('requestedAt'),
                Query.limit(50)
            ]
        );
        return response.documents as unknown as Rental[];
    } catch (error) {
        console.error('Error fetching pending rentals:', error);
        return [];
    }
}

/**
 * Approve a rental
 */
export async function approveRental(rentalId: string, adminId: string): Promise<Rental> {
    const startDate = new Date();

    // Get the rental to know the plan days
    const rental = await databases.getDocument(
        DATABASE_ID,
        COLLECTION_IDS.RENTALS,
        rentalId
    ) as unknown as Rental;

    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + rental.planDays);

    const updated = await databases.updateDocument(
        DATABASE_ID,
        COLLECTION_IDS.RENTALS,
        rentalId,
        {
            status: 'approved',
            startDate: startDate.toISOString(),
            endDate: endDate.toISOString(),
            approvedBy: adminId,
        }
    );
    return updated as unknown as Rental;
}

/**
 * Reject a rental
 */
export async function rejectRental(rentalId: string, adminId: string): Promise<Rental> {
    const updated = await databases.updateDocument(
        DATABASE_ID,
        COLLECTION_IDS.RENTALS,
        rentalId,
        {
            status: 'rejected',
            approvedBy: adminId,
        }
    );
    return updated as unknown as Rental;
}

/**
 * Get all rentals (for admin)
 */
export async function getAllRentals(): Promise<Rental[]> {
    try {
        const response = await databases.listDocuments(
            DATABASE_ID,
            COLLECTION_IDS.RENTALS,
            [
                Query.orderDesc('requestedAt'),
                Query.limit(100)
            ]
        );
        return response.documents as unknown as Rental[];
    } catch (error) {
        console.error('Error fetching all rentals:', error);
        return [];
    }
}

/**
 * Get rental by ID
 */
export async function getRentalById(rentalId: string): Promise<Rental | null> {
    try {
        const doc = await databases.getDocument(
            DATABASE_ID,
            COLLECTION_IDS.RENTALS,
            rentalId
        );
        return doc as unknown as Rental;
    } catch (error) {
        console.error('Error fetching rental:', error);
        return null;
    }
}
