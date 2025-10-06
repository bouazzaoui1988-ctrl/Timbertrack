'use server';
/**
 * @fileOverview User management flow for creating users and setting custom claims.
 * This flow is intended to be called by an admin client.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { getAuth } from 'firebase-admin/auth';
import { initializeApp, getApps, App } from 'firebase-admin/app';
import { UserProfile } from '@/lib/types';
import { getFirestore } from 'firebase-admin/firestore';

// Ensure Firebase Admin is initialized
function getAdminApp(): App {
  if (getApps().length > 0) {
    return getApps()[0];
  }
  return initializeApp();
}

const CreateUserInputSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  username: z.string(),
  role: z.enum(['admin', 'chefService', 'chefCirconscription']),
  circonscriptionId: z.string().optional(),
});
export type CreateUserInput = z.infer<typeof CreateUserInputSchema>;

const CreateUserOutputSchema = z.object({
  uid: z.string(),
  email: z.string(),
  role: z.string(),
});
export type CreateUserOutput = z.infer<typeof CreateUserOutputSchema>;


export const createUserFlow = ai.defineFlow(
  {
    name: 'createUserFlow',
    inputSchema: CreateUserInputSchema,
    outputSchema: CreateUserOutputSchema,
  },
  async (input) => {
    const adminApp = getAdminApp();
    const auth = getAuth(adminApp);
    const firestore = getFirestore(adminApp);

    // 1. Create the user in Firebase Auth
    const userRecord = await auth.createUser({
      email: input.email,
      password: input.password,
      displayName: input.username,
    });

    // 2. Set custom claims for the user
    const customClaims: { [key: string]: any } = { role: input.role };
    if (input.role === 'chefCirconscription' && input.circonscriptionId) {
      customClaims.circonscriptionId = input.circonscriptionId;
    }
    await auth.setCustomUserClaims(userRecord.uid, customClaims);

    // 3. Create a user profile document in Firestore
    const userProfile: UserProfile = {
      id: userRecord.uid,
      username: input.username,
      email: input.email,
      role: input.role,
    };
     if (input.role === 'chefCirconscription' && input.circonscriptionId) {
      userProfile.circonscriptionId = input.circonscriptionId;
    }

    await firestore.collection('users').doc(userRecord.uid).set(userProfile);

    return {
      uid: userRecord.uid,
      email: userRecord.email!,
      role: input.role,
    };
  }
);

export async function createUser(input: CreateUserInput): Promise<CreateUserOutput> {
    // Here you could add an extra layer of security, e.g. checking the caller's JWT.
    // For now, we assume the page calling this is already admin-only.
    return createUserFlow(input);
}
