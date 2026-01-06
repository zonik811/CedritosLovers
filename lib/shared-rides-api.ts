import { databases, DATABASE_ID, COLLECTION_IDS } from './appwrite';
import { Query, ID } from 'appwrite';
import type { Driver, SharedRide, DriverStatus, RideStatus } from './types';

/**
 * DRIVER FUNCTIONS
 */

// Get driver by userId
export async function getDriverByUserId(userId: string): Promise<Driver | null> {
    try {
        const response = await databases.listDocuments(
            DATABASE_ID,
            COLLECTION_IDS.DRIVERS,
            [Query.equal('userId', userId), Query.limit(1)]
        );
        return response.documents.length > 0 ? response.documents[0] as unknown as Driver : null;
    } catch (error) {
        console.error('Error fetching driver:', error);
        return null;
    }
}

// Get driver by ID
export async function getDriverById(driverId: string): Promise<Driver | null> {
    try {
        const doc = await databases.getDocument(DATABASE_ID, COLLECTION_IDS.DRIVERS, driverId);
        return doc as unknown as Driver;
    } catch (error) {
        console.error('Error fetching driver:', error);
        return null;
    }
}

// Register as driver (pending approval)
export async function registerAsDriver(data: {
    userId: string;
    userName: string;
    phone: string;
    vehiclePlate: string;
    vehicleModel: string;
    vehicleColor: string;
    totalSeats: number;
    regularSchedule?: string;
}): Promise<Driver> {
    const doc = await databases.createDocument(
        DATABASE_ID,
        COLLECTION_IDS.DRIVERS,
        ID.unique(),
        {
            ...data,
            status: 'pending',
            requestedAt: new Date().toISOString(),
        }
    );
    return doc as unknown as Driver;
}

// Get pending drivers (admin)
export async function getPendingDrivers(): Promise<Driver[]> {
    try {
        const response = await databases.listDocuments(
            DATABASE_ID,
            COLLECTION_IDS.DRIVERS,
            [
                Query.equal('status', 'pending'),
                Query.orderAsc('requestedAt'),
                Query.limit(50)
            ]
        );
        return response.documents as unknown as Driver[];
    } catch (error) {
        console.error('Error fetching pending drivers:', error);
        return [];
    }
}

// Approve driver (admin)
export async function approveDriver(driverId: string, adminId: string): Promise<Driver> {
    const updated = await databases.updateDocument(
        DATABASE_ID,
        COLLECTION_IDS.DRIVERS,
        driverId,
        {
            status: 'approved',
            approvedBy: adminId,
        }
    );
    return updated as unknown as Driver;
}

// Reject driver (admin)
export async function rejectDriver(driverId: string, adminId: string): Promise<Driver> {
    const updated = await databases.updateDocument(
        DATABASE_ID,
        COLLECTION_IDS.DRIVERS,
        driverId,
        {
            status: 'rejected',
            approvedBy: adminId,
        }
    );
    return updated as unknown as Driver;
}

/**
 * SHARED RIDE FUNCTIONS
 */

// Get active rides (public - upcoming rides with available seats)
export async function getActiveRides(): Promise<SharedRide[]> {
    try {
        const today = new Date().toISOString().split('T')[0];
        const response = await databases.listDocuments(
            DATABASE_ID,
            COLLECTION_IDS.SHARED_RIDES,
            [
                Query.equal('status', 'active'),
                Query.greaterThanEqual('date', today),
                Query.orderAsc('date'),
                Query.limit(50)
            ]
        );
        return response.documents as unknown as SharedRide[];
    } catch (error) {
        console.error('Error fetching active rides:', error);
        return [];
    }
}

// Get rides by driver
export async function getRidesByDriver(driverId: string): Promise<SharedRide[]> {
    try {
        const response = await databases.listDocuments(
            DATABASE_ID,
            COLLECTION_IDS.SHARED_RIDES,
            [
                Query.equal('driverId', driverId),
                Query.orderDesc('date'),
                Query.limit(20)
            ]
        );
        return response.documents as unknown as SharedRide[];
    } catch (error) {
        console.error('Error fetching driver rides:', error);
        return [];
    }
}

// Create a new ride (only approved drivers)
export async function createRide(data: {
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
}): Promise<SharedRide> {
    const doc = await databases.createDocument(
        DATABASE_ID,
        COLLECTION_IDS.SHARED_RIDES,
        ID.unique(),
        {
            ...data,
            availableSeats: data.totalSeats,
            reservations: [],
            status: 'active',
            createdAt: new Date().toISOString(),
        }
    );
    return doc as unknown as SharedRide;
}

// Reserve a seat (decrements availableSeats)
export async function reserveSeat(rideId: string, userId: string, userName: string): Promise<SharedRide> {
    const ride = await databases.getDocument(DATABASE_ID, COLLECTION_IDS.SHARED_RIDES, rideId) as unknown as SharedRide;

    if (ride.availableSeats <= 0) {
        throw new Error('No hay plazas disponibles');
    }

    const reservations = ride.reservations || [];
    if (reservations.includes(userId)) {
        throw new Error('Ya tienes una reserva en este viaje');
    }

    const newAvailableSeats = ride.availableSeats - 1;
    const newStatus = newAvailableSeats === 0 ? 'full' : 'active';

    const updated = await databases.updateDocument(
        DATABASE_ID,
        COLLECTION_IDS.SHARED_RIDES,
        rideId,
        {
            availableSeats: newAvailableSeats,
            reservations: [...reservations, `${userId}:${userName}`],
            status: newStatus,
        }
    );
    return updated as unknown as SharedRide;
}

// Cancel ride (driver only)
export async function cancelRide(rideId: string): Promise<SharedRide> {
    const updated = await databases.updateDocument(
        DATABASE_ID,
        COLLECTION_IDS.SHARED_RIDES,
        rideId,
        {
            status: 'cancelled',
        }
    );
    return updated as unknown as SharedRide;
}

// Mark ride as completed
export async function completeRide(rideId: string): Promise<SharedRide> {
    const updated = await databases.updateDocument(
        DATABASE_ID,
        COLLECTION_IDS.SHARED_RIDES,
        rideId,
        {
            status: 'completed',
        }
    );
    return updated as unknown as SharedRide;
}
