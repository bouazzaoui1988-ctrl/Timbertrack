'use client';

import React, { DependencyList, createContext, useContext, ReactNode, useMemo, useState, useEffect } from 'react';
import { FirebaseApp } from 'firebase/app';
import { Firestore, collection, doc, getDoc } from 'firebase/firestore';
import { Auth, User, onAuthStateChanged } from 'firebase/auth';
import { FirebaseErrorListener } from '@/components/FirebaseErrorListener'
import { buildUserProfile } from '@/lib/roles';
import type { UserProfile, Circonscription } from '@/lib/types';


// Internal state for user authentication
interface UserAuthState {
  user: User | null;
  isUserLoading: boolean;
  userError: Error | null;
  profile: UserProfile | null;
}

// Combined state for the Firebase context
export interface FirebaseContextState {
  areServicesAvailable: boolean; // True if core services (app, firestore, auth instance) are provided
  firebaseApp: FirebaseApp | null;
  firestore: Firestore | null;
  auth: Auth | null; // The Auth service instance
  // User authentication state
  user: User | null;
  profile: UserProfile | null;
  isUserLoading: boolean; // True during initial auth check
  userError: Error | null; // Error from auth listener
}

// Return type for useFirebase()
export interface FirebaseServicesAndUser {
  firebaseApp: FirebaseApp;
  firestore: Firestore;
  auth: Auth;
  user: User | null;
  profile: UserProfile | null;
  isUserLoading: boolean;
  userError: Error | null;
}

// Return type for useUser() - specific to user auth state
export interface UserHookResult { 
  user: User | null;
  profile: UserProfile | null;
  isUserLoading: boolean;
  userError: Error | null;
}

interface FirebaseProviderProps {
  children: ReactNode;
  firebaseApp: FirebaseApp;
  firestore: Firestore;
  auth: Auth;
}


// React Context
export const FirebaseContext = createContext<FirebaseContextState | undefined>(undefined);


/**
 * FirebaseProvider manages and provides Firebase services and user authentication state.
 */
export const FirebaseProvider: React.FC<FirebaseProviderProps> = ({
  children,
  firebaseApp,
  firestore,
  auth,
}) => {
  const [contextValue, setContextValue] = useState<FirebaseContextState>({
    areServicesAvailable: !!(firebaseApp && firestore && auth),
    firebaseApp: firebaseApp || null,
    firestore: firestore || null,
    auth: auth || null,
    user: null,
    profile: null,
    isUserLoading: true,
    userError: null,
  });

  // Effect to subscribe to Firebase auth state changes and build profile
  useEffect(() => {
    if (!auth || !firestore) { 
      setContextValue(prev => ({ ...prev, user: null, profile: null, isUserLoading: false, userError: new Error("Auth or Firestore service not provided.") }));
      return;
    }

    setContextValue(prev => ({ ...prev, isUserLoading: true, userError: null })); 

    const unsubscribe = onAuthStateChanged(
      auth,
      async (firebaseUser) => { 
        if (firebaseUser) {
           try {
                // Fetch user document from Firestore to get the base role and potential circonscriptionId
                const userDocRef = doc(firestore, "users", firebaseUser.uid);
                const userDocSnap = await getDoc(userDocRef);
                const baseProfileData = userDocSnap.exists() ? userDocSnap.data() : {};

                // Build the initial profile
                const profile = buildUserProfile(firebaseUser, baseProfileData);
                
                // If user has a circonscriptionId, fetch the circonscription details
                if (profile && profile.circonscriptionId) {
                    const circDocRef = doc(firestore, "circonscriptions", profile.circonscriptionId);
                    const circDocSnap = await getDoc(circDocRef);
                    if (circDocSnap.exists()) {
                        const circData = circDocSnap.data() as Omit<Circonscription, 'id'>;
                        // Enrich the profile with name and communes
                        profile.circonscriptionName = circData.name;
                        profile.communes = circData.communes;
                    }
                }

                setContextValue(prev => ({ ...prev, user: firebaseUser, profile, isUserLoading: false, userError: null }));

           } catch (error: any) {
               console.error("FirebaseProvider: Error fetching user profile:", error);
               // Still set user, but profile will be null
               const partialProfile = buildUserProfile(firebaseUser, {});
               setContextValue(prev => ({ ...prev, user: firebaseUser, profile: partialProfile, isUserLoading: false, userError: error }));
           }
        } else {
             setContextValue(prev => ({ ...prev, user: null, profile: null, isUserLoading: false, userError: null }));
        }
      },
      (error) => { 
        console.error("FirebaseProvider: onAuthStateChanged error:", error);
        setContextValue(prev => ({ ...prev, user: null, profile: null, isUserLoading: false, userError: error }));
      }
    );
    return () => unsubscribe(); // Cleanup
  }, [auth, firestore]);

  return (
    <FirebaseContext.Provider value={contextValue}>
      <FirebaseErrorListener />
      {children}
    </FirebaseContext.Provider>
  );
};

/**
 * Hook to access core Firebase services and user authentication state.
 * Throws error if core services are not available or used outside provider.
 */
export const useFirebase = (): FirebaseServicesAndUser => {
  const context = useContext(FirebaseContext);

  if (context === undefined) {
    throw new Error('useFirebase must be used within a FirebaseProvider.');
  }

  if (!context.areServicesAvailable || !context.firebaseApp || !context.firestore || !context.auth) {
    throw new Error('Firebase core services not available. Check FirebaseProvider props.');
  }

  return {
    firebaseApp: context.firebaseApp,
    firestore: context.firestore,
    auth: context.auth,
    user: context.user,
    profile: context.profile,
    isUserLoading: context.isUserLoading,
    userError: context.userError,
  };
};

/** Hook to access Firebase Auth instance. */
export const useAuth = (): Auth => {
  const { auth } = useFirebase();
  return auth;
};

/** Hook to access Firestore instance. */
export const useFirestore = (): Firestore => {
  const { firestore } = useFirebase();
  return firestore;
};

/** Hook to access Firebase App instance. */
export const useFirebaseApp = (): FirebaseApp => {
  const { firebaseApp } = useFirebase();
  return firebaseApp;
};

type MemoFirebase <T> = T & {__memo?: boolean};

export function useMemoFirebase<T>(factory: () => T, deps: DependencyList): T | (MemoFirebase<T>) {
  const memoized = useMemo(factory, deps);
  
  if(typeof memoized !== 'object' || memoized === null) return memoized;
  (memoized as MemoFirebase<T>).__memo = true;
  
  return memoized;
}

/**
 * Hook specifically for accessing the authenticated user's state.
 * This provides the User object, loading status, and any auth errors.
 * @returns {UserHookResult} Object with user, isUserLoading, userError.
 */
export const useUser = (): UserHookResult => {
  const { user, profile, isUserLoading, userError } = useFirebase(); // Leverages the main hook
  return { user, profile, isUserLoading, userError };
};
