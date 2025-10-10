
import type { UserProfile, UserRole } from './types';
import type { User } from 'firebase/auth';

// This file determines the user's profile and role based on the data stored in their Firestore document.

export function buildUserProfile(
    firebaseUser: User | null, 
    firestoreData: Partial<UserProfile>
): UserProfile | null {
    if (!firebaseUser || !firebaseUser.email) {
        return null;
    }
    
    let role: UserRole;

    // Special override: grant admin role to a specific user.
    if (firebaseUser.email.toLowerCase() === 'bouazzaoui1988@hotmail.com') {
        role = 'admin';
    } else {
        // The role and circonscription details are taken from the user's document in Firestore.
        // This document is the single source of truth for user permissions and associations.
        role = firestoreData.role || 'chefService'; // Fallback to a default role if not set
    }


    const circonscriptionId = firestoreData.circonscriptionId;
    const circonscriptionName = firestoreData.circonscriptionName;
    const communes = firestoreData.communes;

    return {
        // Use the email as the ID for consistency with how documents are stored.
        id: firebaseUser.email, 
        email: firebaseUser.email,
        role,
        circonscriptionId,
        circonscriptionName,
        communes
    };
}
