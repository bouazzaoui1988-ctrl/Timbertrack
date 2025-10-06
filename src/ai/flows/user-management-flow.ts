'use server';
/**
 * @fileOverview User management flows for creating, updating, and deleting users.
 * These flows are intended to be called by an admin client.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { getAuth } from 'firebase-admin/auth';
import { initializeApp, getApps, App, type AppOptions, deleteApp } from 'firebase-admin/app';
import { UserProfile } from '@/lib/types';
import { getFirestore } from 'firebase-admin/firestore';
import { firebaseConfig } from '@/firebase/config';

// Ensure Firebase Admin is initialized with credentials
function getAdminApp(): App {
  const appName = 'firebase-admin-app-user-management';
  const existingApp = getApps().find(app => app.name === appName);
  if (existingApp) {
    return existingApp;
  }

  const appOptions: AppOptions = {
      projectId: firebaseConfig.projectId,
  };

  if (process.env.FIREBASE_SERVICE_ACCOUNT_EMAIL && process.env.FIREBASE_PRIVATE_KEY) {
      appOptions.credential = {
          clientEmail: process.env.FIREBASE_SERVICE_ACCOUNT_EMAIL,
          privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
          projectId: firebaseConfig.projectId
      }
  }

  return initializeApp(appOptions, appName);
}

// Schemas for Create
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

// Schemas for Update
const UpdateUserInputSchema = z.object({
  uid: z.string(),
  username: z.string(),
  role: z.enum(['admin', 'chefService', 'chefCirconscription']),
  circonscriptionId: z.string().optional(),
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

    const userRecord = await auth.createUser({
      email: input.email,
      password: input.password,
      displayName: input.username,
    });

    const customClaims: { [key: string]: any } = { role: input.role };
    if (input.role === 'chefCirconscription' && input.circonscriptionId) {
      customClaims.circonscriptionId = input.circonscriptionId;
    }
    await auth.setCustomUserClaims(userRecord.uid, customClaims);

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
        
        await auth.updateUser(input.uid, { displayName: input.username });

        const customClaims: { [key: string]: any } = { role: input.role };
        if (input.role === 'chefCirconscription' && input.circonscriptionId) {
            customClaims.circonscriptionId = input.circonscriptionId;
        } else {
            customClaims.circonscriptionId = null; // Remove claim if not chefCirconscription
        }
        await auth.setCustomUserClaims(input.uid, customClaims);

        const userProfileRef = firestore.collection('users').doc(input.uid);
        const userProfileUpdate: Partial<UserProfile> = {
            username: input.username,
            role: input.role,
            circonscriptionId: input.circonscriptionId || undefined,
        };
        
        if (input.role !== 'chefCirconscription') {
            userProfileUpdate.circonscriptionId = undefined;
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
