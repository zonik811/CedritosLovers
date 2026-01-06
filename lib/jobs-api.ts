import { databases, DATABASE_ID, COLLECTION_IDS } from './appwrite';
import { Query, ID } from 'appwrite';
import type { Job, JobType, AdPlanType } from './types';

/**
 * Get all active jobs (public listing)
 */
export async function getActiveJobs(jobType?: JobType): Promise<Job[]> {
    try {
        const now = new Date().toISOString();
        const queries = [
            Query.equal('status', 'approved'),
            Query.greaterThan('endDate', now),
            Query.orderDesc('$createdAt'),
            Query.limit(50)
        ];

        if (jobType) {
            queries.push(Query.equal('jobType', jobType));
        }

        const response = await databases.listDocuments(
            DATABASE_ID,
            COLLECTION_IDS.JOBS,
            queries
        );
        return response.documents as unknown as Job[];
    } catch (error) {
        console.error('Error fetching active jobs:', error);
        return [];
    }
}

/**
 * Get jobs for a specific vendor
 */
export async function getVendorJobs(vendorId: string): Promise<Job[]> {
    try {
        const response = await databases.listDocuments(
            DATABASE_ID,
            COLLECTION_IDS.JOBS,
            [
                Query.equal('vendorId', vendorId),
                Query.orderDesc('requestedAt'),
                Query.limit(20)
            ]
        );
        return response.documents as unknown as Job[];
    } catch (error) {
        console.error('Error fetching vendor jobs:', error);
        return [];
    }
}

/**
 * Create a new job request
 */
export async function createJobRequest(data: {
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
}): Promise<Job> {
    const doc = await databases.createDocument(
        DATABASE_ID,
        COLLECTION_IDS.JOBS,
        ID.unique(),
        {
            ...data,
            status: 'pending',
            requestedAt: new Date().toISOString(),
        }
    );
    return doc as unknown as Job;
}

/**
 * Get pending job requests (for admin)
 */
export async function getPendingJobs(): Promise<Job[]> {
    try {
        const response = await databases.listDocuments(
            DATABASE_ID,
            COLLECTION_IDS.JOBS,
            [
                Query.equal('status', 'pending'),
                Query.orderAsc('requestedAt'),
                Query.limit(50)
            ]
        );
        return response.documents as unknown as Job[];
    } catch (error) {
        console.error('Error fetching pending jobs:', error);
        return [];
    }
}

/**
 * Approve a job
 */
export async function approveJob(jobId: string, adminId: string): Promise<Job> {
    const startDate = new Date();

    const job = await databases.getDocument(
        DATABASE_ID,
        COLLECTION_IDS.JOBS,
        jobId
    ) as unknown as Job;

    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + job.planDays);

    const updated = await databases.updateDocument(
        DATABASE_ID,
        COLLECTION_IDS.JOBS,
        jobId,
        {
            status: 'approved',
            startDate: startDate.toISOString(),
            endDate: endDate.toISOString(),
            approvedBy: adminId,
        }
    );
    return updated as unknown as Job;
}

/**
 * Reject a job
 */
export async function rejectJob(jobId: string, adminId: string): Promise<Job> {
    const updated = await databases.updateDocument(
        DATABASE_ID,
        COLLECTION_IDS.JOBS,
        jobId,
        {
            status: 'rejected',
            approvedBy: adminId,
        }
    );
    return updated as unknown as Job;
}
