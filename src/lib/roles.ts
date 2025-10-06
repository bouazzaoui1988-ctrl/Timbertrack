
import type { UserProfile, UserRole } from './types';
import type { User } from 'firebase/auth';

// --- Static Role Configuration ---

const ADMIN_EMAILS = [
    "bouazzaoui1988@hotmail.com",
    "bouazzaoui1988@gmail.com",
];

const CHEF_SERVICE_EMAILS = [
    "sgestionsba@gmail.com"
];

const CHEF_CIRCONSCRIPTION_MAP: Record<string, string> = {
    "bgestionsab@gmail.com": "Sidi Ali Benyoub",
    "bgestionrem@gmail.com": "Ras El Ma"
};

// --- Role Logic ---

/**
 * Determines the role and circonscription of a user based on their email.
 * @param email The user's email address.
 * @returns An object containing the UserRole and optional circonscriptionName.
 */
function getRoleFromEmail(email: string): { role: UserRole; circonscriptionName?: string } {
    if (ADMIN_EMAILS.includes(email)) {
        return { role: 'admin' };
    }
    if (CHEF_SERVICE_EMAILS.includes(email)) {
        return { role: 'chefService' };
    }
    if (CHEF_CIRCONSCRIPTION_MAP[email]) {
        return { role: 'chefCirconscription', circonscriptionName: CHEF_CIRCONSCRIPTION_MAP[email] };
    }
    // Default role if email not found in any list
    return { role: 'chefService' }; 
}

/**
 * Enriches the basic Firebase User object with application-specific role and profile data.
 * @param firebaseUser The user object from Firebase Authentication.
 * @returns A UserProfile object or null if the input is null.
 */
export function buildUserProfile(firebaseUser: User | null): UserProfile | null {
    if (!firebaseUser || !firebaseUser.email) {
        return null;
    }

    const { role, circonscriptionName } = getRoleFromEmail(firebaseUser.email);

    return {
        id: firebaseUser.uid,
        email: firebaseUser.email,
        role: role,
        circonscriptionName: circonscriptionName,
    };
}
