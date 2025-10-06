'use server';
/**
 * @fileOverview User management flows for creating, updating, and deleting users.
 * These flows are intended to be called by an admin client.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { getAuth } from 'firebase-admin/auth';
import { initializeApp, getApps, App } from 'firebase-admin/app';
import { UserProfile } from '@/lib/types';
import { getFirestore } from 'firebase-admin/firestore';

// Ensure Firebase Admin is initialized
function getAdminApp(): App {
  const appName = 'firebase-admin-app-user-management';
  const existingApp = getApps().find(app => app.name === appName);
  if (existingApp) {
    return existingApp;
  }
  // In a managed cloud environment, initializeApp() should be called without arguments.
  // It will automatically use the available service account credentials.
  return initializeApp({}, appName);
}

// Helper to get Circonscription ID from its name
async function getCirconscriptionIdByName(firestore: FirebaseFirestore.Firestore, name: string): Promise<string | null> {
    const circonscriptionsRef = firestore.collection('circonscriptions');
    const snapshot = await circonscriptionsRef.where('name', '==', name).limit(1).get();
    if (snapshot.empty) {
        console.warn(`Circonscription with name '${name}' not found.`);
        return null;
    }
    return snapshot.docs[0].id;
}


// Schemas for Create
const CreateUserInputSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  username: z.string(),
  role: z.enum(['admin', 'chefService', 'chefCirconscription']),
  circonscriptionName: z.string().optional(),
});
export type CreateUserInput = z.infer<typeof CreateUserInputSchema>;

const CreateUserOutputSchema = z.object({
  uid: z.string(),
  email: z.string(),
  role: z.string(),
});
export type CreateUserOutput = z.infer<typeof CreateUserOutputSchema>;

// Schemas for Update
const UpdateUserInputSchema = z.object({
  uid: z.string(),
  username: z.string(),
  role: z.enum(['admin', 'chefService', 'chefCirconscription']),
  circonscriptionName: z.string().optional(),
});
export type UpdateUserInput = z.infer<typeof UpdateUserInputSchema>;

const UpdateUserOutputSchema = z.object({
  uid: z.string(),
  role: z.string(),
});
export type UpdateUserOutput = z.infer<typeof UpdateUserOutputSchema>;

// Schemas for Delete
const DeleteUserInputSchema = z.object({
  uid: z.string(),
});
export type DeleteUserInput = z.infer<typeof DeleteUserInputSchema>;

const DeleteUserOutputSchema = z.object({
  uid: z.string(),
  message: z.string(),
});
export type DeleteUserOutput = z.infer<typeof DeleteUserOutputSchema>;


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

    let circonscriptionId: string | undefined = undefined;
    if (input.role === 'chefCirconscription' && input.circonscriptionName) {
        const foundId = await getCirconscriptionIdByName(firestore, input.circonscriptionName);
        if (!foundId) throw new Error(`Circonscription '${input.circonscriptionName}' not found.`);
        circonscriptionId = foundId;
    }

    const userRecord = await auth.createUser({
      email: input.email,
      password: input.password,
      displayName: input.username,
    });

    const customClaims: { [key: string]: any } = { role: input.role };
    if (circonscriptionId) {
      customClaims.circonscriptionId = circonscriptionId;
    }
    await auth.setCustomUserClaims(userRecord.uid, customClaims);

    const userProfile: UserProfile = {
      id: userRecord.uid,
      username: input.username,
      email: input.email,
      role: input.role,
    };
     if (circonscriptionId) {
      userProfile.circonscriptionId = circonscriptionId;
      userProfile.circonscriptionName = input.circonscriptionName;
    }

    await firestore.collection('users').doc(userRecord.uid).set(userProfile);

    return {
      uid: userRecord.uid,
      email: userRecord.email!,
      role: input.role,
    };
  }
);

export const updateUserFlow = ai.defineFlow(
    {
        name: 'updateUserFlow',
        inputSchema: UpdateUserInputSchema,
        outputSchema: UpdateUserOutputSchema,
    },
    async (input) => {
        const adminApp = getAdminApp();
        const auth = getAuth(adminApp);
        const firestore = getFirestore(adminApp);

        let circonscriptionId: string | undefined = undefined;
        let circonscriptionName: string | undefined = undefined;

        if (input.role === 'chefCirconscription' && input.circonscriptionName) {
            const foundId = await getCirconscriptionIdByName(firestore, input.circonscriptionName);
            if (!foundId) throw new Error(`Circonscription '${input.circonscriptionName}' not found.`);
            circonscriptionId = foundId;
            circonscriptionName = input.circonscriptionName;
        }
        
        await auth.updateUser(input.uid, { displayName: input.username });

        const customClaims: { [key: string]: any } = { role: input.role };
        if (circonscriptionId) {
            customClaims.circonscriptionId = circonscriptionId;
        } else {
            // Ensure the claim is removed if the role is no longer chefCirconscription
            customClaims.circonscriptionId = undefined;
        }
        await auth.setCustomUserClaims(input.uid, customClaims);

        const userProfileRef = firestore.collection('users').doc(input.uid);
        const userProfileUpdate: { [key:string]: any} = {
            username: input.username,
            role: input.role,
        };
        
        if (input.role === 'chefCirconscription') {
           userProfileUpdate.circonscriptionId = circonscriptionId;
           userProfileUpdate.circonscriptionName = circonscriptionName;
        } else {
            userProfileUpdate.circonscriptionId = undefined;
            userProfileUpdate.circonscriptionName = undefined;
        }

        await userProfileRef.update(userProfileUpdate);

        return {
            uid: input.uid,
            role: input.role,
        };
    }
);

export const deleteUserFlow = ai.defineFlow(
    {
        name: 'deleteUserFlow',
        inputSchema: DeleteUserInputSchema,
        outputSchema: DeleteUserOutputSchema,
    },
    async (input) => {
        const adminApp = getAdminApp();
        const auth = getAuth(adminApp);
        const firestore = getFirestore(adminApp);

        await auth.deleteUser(input.uid);
        await firestore.collection('users').doc(input.uid).delete();
        
        return {
            uid: input.uid,
            message: `User ${input.uid} has been deleted successfully.`,
        };
    }
);

// Wrapper functions
export async function createUser(input: CreateUserInput): Promise<CreateUserOutput> {
    return createUserFlow(input);
}

export async function updateUser(input: UpdateUserInput): Promise<UpdateUserOutput> {
    return updateUserFlow(input);
}

export async function deleteUser(input: DeleteUserInput): Promise<DeleteUserOutput> {
    return deleteUserFlow(input);
}
