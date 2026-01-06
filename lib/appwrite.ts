import { Client, Databases, Account, Storage } from 'appwrite';

const client = new Client();

client
    .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT || 'https://cloud.appwrite.io/v1')
    .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID || '');

export const account = new Account(client);
export const databases = new Databases(client);
export const storage = new Storage(client);

export { client };

// Database and Collection IDs
export const DATABASE_ID = process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID || '';

export const COLLECTION_IDS = {
    USERS: process.env.NEXT_PUBLIC_APPWRITE_COLLECTION_USERS || 'users_profiles',
    CATEGORIES: process.env.NEXT_PUBLIC_APPWRITE_COLLECTION_CATEGORIES || 'categories',
    SUBCATEGORIES: process.env.NEXT_PUBLIC_APPWRITE_COLLECTION_SUBCATEGORIES || 'subcategories',
    VENDORS: process.env.NEXT_PUBLIC_APPWRITE_COLLECTION_VENDORS || 'vendors',
    REVIEWS: process.env.NEXT_PUBLIC_APPWRITE_COLLECTION_REVIEWS || 'reviews',
    NEWS: process.env.NEXT_PUBLIC_APPWRITE_COLLECTION_NEWS || 'news',
    EVENTS: process.env.NEXT_PUBLIC_APPWRITE_COLLECTION_EVENTS || 'events',
    BUS_ROUTES: process.env.NEXT_PUBLIC_APPWRITE_COLLECTION_BUS_ROUTES || 'bus_routes',
    VENDOR_REQUESTS: process.env.NEXT_PUBLIC_APPWRITE_COLLECTION_VENDOR_REQUESTS || 'vendor_requests',
    SENIOR_ACTIVITIES: process.env.NEXT_PUBLIC_APPWRITE_COLLECTION_SENIOR_ACTIVITIES || 'senior_activities',
    VENDOR_EXTENDED_INFO: process.env.NEXT_PUBLIC_APPWRITE_COLLECTION_VENDOR_EXTENDED_INFO || 'vendor_extended_info',
    FAVORITES: process.env.NEXT_PUBLIC_APPWRITE_COLLECTION_FAVORITES || 'favorites',
    ADVERTISEMENTS: process.env.NEXT_PUBLIC_APPWRITE_COLLECTION_ADVERTISEMENTS || 'advertisements',
    RENTALS: process.env.NEXT_PUBLIC_APPWRITE_COLLECTION_RENTALS || 'rentals',
    CLASSIFIEDS: process.env.NEXT_PUBLIC_APPWRITE_COLLECTION_CLASSIFIEDS || 'classifieds',
    JOBS: process.env.NEXT_PUBLIC_APPWRITE_COLLECTION_JOBS || 'jobs',
    DRIVERS: process.env.NEXT_PUBLIC_APPWRITE_COLLECTION_DRIVERS || 'drivers',
    SHARED_RIDES: process.env.NEXT_PUBLIC_APPWRITE_COLLECTION_SHARED_RIDES || 'shared_rides',
};

export const BUCKET_ID = process.env.NEXT_PUBLIC_APPWRITE_BUCKET_IMAGES || 'vendor-images';
