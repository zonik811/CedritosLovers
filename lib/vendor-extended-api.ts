import { databases, DATABASE_ID, COLLECTION_IDS } from './appwrite';
import { Query, ID } from 'appwrite';
import type { VendorExtendedInfo, VendorSchedule, VendorScheduleDay } from './types';

// Helper: Default schedule (Lun-Vie 9am-6pm, Sáb 9am-2pm, Dom cerrado)
export function getDefaultSchedule(): VendorSchedule {
    const workday: VendorScheduleDay = { open: "09:00", close: "18:00", closed: false };
    const saturday: VendorScheduleDay = { open: "09:00", close: "14:00", closed: false };
    const sunday: VendorScheduleDay = { open: "00:00", close: "00:00", closed: true };

    return {
        monday: workday,
        tuesday: workday,
        wednesday: workday,
        thursday: workday,
        friday: workday,
        saturday: saturday,
        sunday: sunday,
    };
}

// Get extended info for a vendor
export async function getVendorExtendedInfo(vendorId: string): Promise<VendorExtendedInfo | null> {
    try {
        const response = await databases.listDocuments(
            DATABASE_ID,
            COLLECTION_IDS.VENDOR_EXTENDED_INFO,
            [Query.equal('vendorId', vendorId), Query.limit(1)]
        );
        return response.documents[0]
            ? (response.documents[0] as unknown as VendorExtendedInfo)
            : null;
    } catch (error) {
        console.error('Error fetching vendor extended info:', error);
        return null;
    }
}

// Create or update extended info
export async function upsertVendorExtendedInfo(
    vendorId: string,
    data: Partial<Omit<VendorExtendedInfo, '$id' | '$createdAt' | '$updatedAt' | 'vendorId'>>
): Promise<VendorExtendedInfo> {
    const existing = await getVendorExtendedInfo(vendorId);

    const payload = {
        vendorId,
        hasDelivery: data.hasDelivery ?? false,
        deliveryFee: data.deliveryFee,
        minDeliveryAmount: data.minDeliveryAmount,
        schedule: data.schedule || JSON.stringify(getDefaultSchedule()),
        specialHours: data.specialHours,
        updated: new Date().toISOString(),
    };

    if (existing) {
        // Update
        return await databases.updateDocument(
            DATABASE_ID,
            COLLECTION_IDS.VENDOR_EXTENDED_INFO,
            existing.$id,
            payload
        ) as unknown as VendorExtendedInfo;
    } else {
        // Create
        return await databases.createDocument(
            DATABASE_ID,
            COLLECTION_IDS.VENDOR_EXTENDED_INFO,
            ID.unique(),
            payload
        ) as unknown as VendorExtendedInfo;
    }
}

// Delete extended info
export async function deleteVendorExtendedInfo(vendorId: string): Promise<void> {
    const existing = await getVendorExtendedInfo(vendorId);
    if (existing) {
        await databases.deleteDocument(
            DATABASE_ID,
            COLLECTION_IDS.VENDOR_EXTENDED_INFO,
            existing.$id
        );
    }
}

// Helper: Parse schedule from JSON string
export function parseSchedule(scheduleJson: string): VendorSchedule {
    try {
        return JSON.parse(scheduleJson) as VendorSchedule;
    } catch (error) {
        console.error('Error parsing schedule:', error);
        return getDefaultSchedule();
    }
}

// Helper: Get day name in Spanish
export function getDayNameES(dayKey: keyof VendorSchedule): string {
    const names: Record<keyof VendorSchedule, string> = {
        monday: 'Lunes',
        tuesday: 'Martes',
        wednesday: 'Miércoles',
        thursday: 'Jueves',
        friday: 'Viernes',
        saturday: 'Sábado',
        sunday: 'Domingo',
    };
    return names[dayKey];
}
