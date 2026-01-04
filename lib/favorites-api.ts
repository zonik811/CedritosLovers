import { databases, DATABASE_ID, COLLECTION_IDS } from './appwrite';
import { Query, ID } from 'appwrite';
import type { Favorite } from './types';

/**
 * Get all favorites for a user
 */
export async function getUserFavorites(userId: string): Promise<Favorite[]> {
    try {
        const response = await databases.listDocuments(
            DATABASE_ID,
            COLLECTION_IDS.FAVORITES,
            [Query.equal('userId', userId), Query.limit(100)]
        );
        return response.documents as unknown as Favorite[];
    } catch (error) {
        console.error('Error fetching favorites:', error);
        return [];
    }
}

/**
 * Check if a vendor is favorited by a user
 */
export async function isFavorite(userId: string, vendorId: string): Promise<boolean> {
    try {
        const response = await databases.listDocuments(
            DATABASE_ID,
            COLLECTION_IDS.FAVORITES,
            [
                Query.equal('userId', userId),
                Query.equal('vendorId', vendorId),
                Query.limit(1)
            ]
        );
        return response.documents.length > 0;
    } catch (error) {
        console.error('Error checking favorite:', error);
        return false;
    }
}

/**
 * Add a vendor to favorites
 */
export async function addFavorite(userId: string, vendorId: string): Promise<Favorite | null> {
    try {
        const doc = await databases.createDocument(
            DATABASE_ID,
            COLLECTION_IDS.FAVORITES,
            ID.unique(),
            { userId, vendorId }
        );
        return doc as unknown as Favorite;
    } catch (error: any) {
        // Duplicate error (already favorited)
        if (error.code === 409) {
            console.log('Already favorited');
            return null;
        }
        console.error('Error adding favorite:', error);
        throw error;
    }
}

/**
 * Remove a vendor from favorites
 */
export async function removeFavorite(userId: string, vendorId: string): Promise<boolean> {
    try {
        // Find the favorite document
        const response = await databases.listDocuments(
            DATABASE_ID,
            COLLECTION_IDS.FAVORITES,
            [
                Query.equal('userId', userId),
                Query.equal('vendorId', vendorId),
                Query.limit(1)
            ]
        );

        if (response.documents.length === 0) {
            return false;
        }

        // Delete it
        await databases.deleteDocument(
            DATABASE_ID,
            COLLECTION_IDS.FAVORITES,
            response.documents[0].$id
        );

        return true;
    } catch (error) {
        console.error('Error removing favorite:', error);
        return false;
    }
}

/**
 * Toggle favorite status
 */
export async function toggleFavorite(userId: string, vendorId: string): Promise<boolean> {
    const favorited = await isFavorite(userId, vendorId);

    if (favorited) {
        await removeFavorite(userId, vendorId);
        return false;
    } else {
        await addFavorite(userId, vendorId);
        return true;
    }
}

/**
 * Get favorite vendor IDs for a user (for batch checking)
 */
export async function getFavoriteVendorIds(userId: string): Promise<string[]> {
    const favorites = await getUserFavorites(userId);
    return favorites.map(f => f.vendorId);
}
