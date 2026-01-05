'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { account, databases, DATABASE_ID, COLLECTION_IDS } from '@/lib/appwrite';
import { Models, ID } from 'appwrite';

interface AuthContextType {
    user: Models.User<Models.Preferences> | null;
    loading: boolean;
    login: (email: string, password: string) => Promise<void>;
    logout: () => Promise<void>;
    register: (email: string, password: string, name: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<Models.User<Models.Preferences> | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        checkUser();
    }, []);

    async function checkUser() {
        try {
            const currentUser = await account.get();
            setUser(currentUser);

            // Ensure user profile exists
            await ensureUserProfile(currentUser);
        } catch (error) {
            setUser(null);
        } finally {
            setLoading(false);
        }
    }

    // Create user profile if it doesn't exist
    async function ensureUserProfile(authUser: Models.User<Models.Preferences>) {
        try {
            await databases.getDocument(
                DATABASE_ID,
                COLLECTION_IDS.USERS,
                authUser.$id
            );
            // Profile exists, all good
        } catch (error: any) {
            // If 404, create the profile
            if (error.code === 404) {
                console.log('📝 Creating missing user profile...');
                try {
                    await databases.createDocument(
                        DATABASE_ID,
                        COLLECTION_IDS.USERS,
                        authUser.$id,
                        {
                            userId: authUser.$id,
                            displayName: authUser.name || authUser.email.split('@')[0],
                            role: 'client',
                            createdAt: new Date().toISOString(),
                            updatedAt: new Date().toISOString(),
                        }
                    );
                    console.log('✅ User profile created automatically');
                } catch (createError: any) {
                    console.error('❌ Could not auto-create profile:', createError.message);
                }
            }
        }
    }

    async function login(email: string, password: string) {
        await account.createEmailPasswordSession(email, password);
        await checkUser();
    }

    async function logout() {
        try {
            await account.deleteSession('current');
        } catch (error) {
            // Ignore logout errors
        }
        setUser(null);
    }

    async function register(email: string, password: string, name: string) {
        try {
            // Create user in Appwrite Auth
            const newUser = await account.create(ID.unique(), email, password, name);

            // Create user profile with 'client' role by default
            try {
                await databases.createDocument(
                    DATABASE_ID,
                    COLLECTION_IDS.USERS,
                    newUser.$id,
                    {
                        userId: newUser.$id,
                        displayName: name,
                        role: 'client',
                        createdAt: new Date().toISOString(),
                        updatedAt: new Date().toISOString(),
                    }
                );
                console.log('✅ User profile created successfully');
            } catch (error: any) {
                console.error('❌ Error creating user profile:', error);
                console.error('Error details:', JSON.stringify(error, null, 2));
                // Don't throw - the ensureUserProfile will create it on next login
                console.log('⚠️ Profile will be created on first login');
            }

            // Login after successful registration
            await login(email, password);
        } catch (error: any) {
            console.error('Registration error:', error);
            throw error;
        }
    }

    return (
        <AuthContext.Provider value={{ user, loading, login, logout, register }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
