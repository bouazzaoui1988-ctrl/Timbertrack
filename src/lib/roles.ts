
import type { UserProfile, UserRole, Circonscription } from './types';
import type { User } from 'firebase/auth';

// --- Static Role Configuration ---

const ADMIN_EMAILS = [
    "bouazzaoui1988@hotmail.com",
    "bouazzaoui1988@gmail.com",
];

const CHEF_SERVICE_EMAILS = [
    "sgestionsba@gmail.com"
];

// This map associates an email with a *name* of a circonscription.
// The actual list of communes will be fetched from the 'circonscriptions' collection in Firestore.
const CIRCONSCRIPTION_EMAIL_MAP: Record<string, string> = {
    "bgestionsab@gmail.com": "Sidi Ali Benyoub",
    "bgestionrem@gmail.com": "Ras El Ma",
    // Add other email to circonscription name mappings here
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
    return { role: 'chefService' }; 
}

export function buildUserProfile(
    firebaseUser: User | null, 
    circonscriptions: Circonscription[] | null
): UserProfile | null {
    if (!firebaseUser || !firebaseUser.email) {
        return null;
    }

    const { role, circonscriptionName } = getRoleFromEmail(firebaseUser.email);

    let associatedCommunes: string[] | undefined = undefined;
    if (role === 'chefCirconscription' && circonscriptionName && circonscriptions) {
        const foundCirconscription = circonscriptions.find(c => c.name === circonscriptionName);
        if (foundCirconscription) {
            associatedCommunes = foundCirconscription.communes;
        }
    }

    return {
        id: firebaseUser.uid,
        email: firebaseUser.email,
        role: role,
        circonscriptionName: circonscriptionName,
        communes: associatedCommunes,
    };
}
