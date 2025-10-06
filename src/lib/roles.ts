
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

type CirconscriptionConfig = {
    name: string;
    communes: string[];
};

const CIRCONSCRIPTION_MAP: Record<string, CirconscriptionConfig> = {
    "bgestionsab@gmail.com": {
        name: "Sidi Ali Benyoub",
        communes: [
            "Sidi Ali Benyoub", "Tabia", "Boukhanifis", "Bedrabine El Mokrani", 
            "Chettouane Belaila", "Ben Badis", "Hassi Zahana", 
            "Sidi Daho des Zairs", "Sidi Ali Boussidi", "Lamtar", "Aïn Kada"
        ]
    },
    "bgestionrem@gmail.com": {
        name: "Ras El Ma",
        communes: ["Ras El Ma", "Oued Sebaa", "Sidi Chaib", "Marhoum", "Redjem Demouche"]
    }
};

const getRoleFromEmail = (email: string): { role: UserRole; circonscriptionName?: string, associatedCommunes?: string[] } => {
    if (ADMIN_EMAILS.includes(email)) {
        return { role: 'admin' };
    }
    if (CHEF_SERVICE_EMAILS.includes(email)) {
        return { role: 'chefService' };
    }
    const circonscriptionConfig = CIRCONSCRIPTION_MAP[email];
    if (circonscriptionConfig) {
        return { 
            role: 'chefCirconscription', 
            circonscriptionName: circonscriptionConfig.name,
            associatedCommunes: circonscriptionConfig.communes
        };
    }
    return { role: 'chefService' }; 
}

export function buildUserProfile(firebaseUser: User | null): UserProfile | null {
    if (!firebaseUser || !firebaseUser.email) {
        return null;
    }

    const { role, circonscriptionName, associatedCommunes } = getRoleFromEmail(firebaseUser.email);

    return {
        id: firebaseUser.uid,
        email: firebaseUser.email,
        role: role,
        circonscriptionName: circonscriptionName,
        communes: associatedCommunes
    };
}
