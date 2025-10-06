
import type { UserProfile, UserRole } from './types';
import type { User } from 'firebase/auth';

// --- Static Role Configuration ---
// This is now only a fallback for initial creation if a profile doesn't exist.
// The primary source of truth is the 'users' collection in Firestore.

const ADMIN_EMAILS = [
    "bouazzaoui1988@hotmail.com",
    "bouazzaoui1988@gmail.com",
];

const CHEF_SERVICE_EMAILS = [
    "sgestionsba@gmail.com"
];

// This map is now a fallback or for initial role determination before profile is loaded
const CIRCONSCRIPTION_EMAIL_MAP: Record<string, string> = {
    "bgestionsab@gmail.com": "Sidi Ali Benyoub",
    "bgestionrem@gmail.com": "Ras El Ma",
};

const getRoleFromEmail = (email: string): { role: UserRole; circonscriptionName?: string } => {
    if (ADMIN_EMAILS.includes(email)) {
        return { role: 'admin' };
    }
    if (CHEF_SERVICE_EMAILS.includes(email)) {
        return { role: 'chefService' };
    }
    const circonscriptionName = CIRCONSCRIPTION_EMAIL_MAP[email];
    if (circonscriptionName) {
        return { 
            role: 'chefCirconscription', 
            circonscriptionName: circonscriptionName,
        };
    }
    // Default fallback role if email is not found
    return { role: 'chefService' }; 
}

export function buildUserProfile(
    firebaseUser: User | null, 
    firestoreData: Partial<UserProfile>
): UserProfile | null {
    if (!firebaseUser || !firebaseUser.email) {
        return null;
    }

    // Role from Firestore takes precedence, otherwise fallback to email-based role
    const role = firestoreData.role || getRoleFromEmail(firebaseUser.email).role;
    const circonscriptionId = firestoreData.circonscriptionId;
    const circonscriptionName = firestoreData.circonscriptionName;

    return {
        id: firebaseUser.uid,
        email: firebaseUser.email,
        role,
        circonscriptionId,
        circonscriptionName,
        // 'communes' will be populated later in the provider if applicable
    };
}

    