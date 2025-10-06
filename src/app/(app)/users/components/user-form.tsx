
"use client"

import * as React from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { LoaderCircle } from "lucide-react"
import type { UserProfile, UserRole, Circonscription } from "@/lib/types"
import { Combobox } from "@/components/ui/combobox"
import { doc, getDoc, getDocs, setDoc, updateDoc, collection, query, where } from "firebase/firestore"
import { useFirestore } from "@/firebase"

const userSchema = z.object({
  email: z.string().email("Adresse e-mail invalide."),
  role: z.enum(["admin", "chefService", "chefCirconscription"]),
  circonscriptionName: z.string().optional(),
})

interface UserFormProps {
  isOpen: boolean
  onClose: (shouldRefetch: boolean) => void
  user: UserProfile | null
  circonscriptions: Circonscription[]
}

// This is a client-side utility, it won't be bundled in server components.
async function getCirconscriptionIdByName(firestore: any, name: string): Promise<string | null> {
    if (!name) return null;
    const q = query(collection(firestore, 'circonscriptions'), where("name", "==", name));
    const querySnapshot = await getDocs(q);
    if (!querySnapshot.empty) {
        return querySnapshot.docs[0].id;
    }
    return null;
}


export function UserForm({ isOpen, onClose, user, circonscriptions }: UserFormProps) {
  const { toast } = useToast()
  const firestore = useFirestore();
  const [error, setError] = React.useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = React.useState(false)

  const form = useForm<z.infer<typeof userSchema>>({
    resolver: zodResolver(userSchema),
    defaultValues: {
      email: user?.email || "",
      role: user?.role || "chefService",
      circonscriptionName: user?.circonscriptionName || "",
    },
  })
  
  const selectedRole = form.watch("role");

  React.useEffect(() => {
    form.reset({
      email: user?.email || "",
      role: user?.role || "chefService",
      circonscriptionName: user?.circonscriptionName || "",
    });
    setError(null);
  }, [user, isOpen, form]);
  
  React.useEffect(() => {
    if (selectedRole !== 'chefCirconscription') {
      form.setValue('circonscriptionName', '');
    }
  }, [selectedRole, form]);

  async function onSubmit(values: z.infer<typeof userSchema>) {
    if (!firestore) return;
    setError(null)
    setIsSubmitting(true)

    try {
        const userData: Partial<UserProfile> = {
            email: values.email,
            role: values.role as UserRole,
        };

        if (values.role === 'chefCirconscription' && values.circonscriptionName) {
            const circonscriptionId = await getCirconscriptionIdByName(firestore, values.circonscriptionName);
            if (!circonscriptionId) {
                throw new Error(`Circonscription "${values.circonscriptionName}" non trouvée.`);
            }
            userData.circonscriptionId = circonscriptionId;
            userData.circonscriptionName = values.circonscriptionName;
        } else {
            // Ensure these fields are not even in the object if the role is not chefCirconscription
            delete userData.circonscriptionId;
            delete userData.circonscriptionName;
        }
        
        if (user) { // Update user
            const userRef = doc(firestore, "users", user.id);
            // When updating, we need to explicitly set fields to null or delete them if they are no longer applicable
             const updateData = {
                role: userData.role,
                circonscriptionId: userData.circonscriptionId || null,
                circonscriptionName: userData.circonscriptionName || null,
            };

            await updateDoc(userRef, updateData);

            toast({
                title: "Utilisateur mis à jour",
                description: `Le compte pour ${values.email} a été mis à jour.`,
            })
        } else { // Create user (document only, auth user must be created manually)
            const userQuery = query(collection(firestore, "users"), where("email", "==", values.email));
            const existingUser = await getDocs(userQuery);

            if (!existingUser.empty) {
                 throw new Error("Un utilisateur avec cet email existe déjà.");
            }
            
            // This is just creating the profile document. The actual Firebase Auth user
            // needs to be created in the Firebase Console. We use the email as a temporary ID
            // which should be replaced by the actual UID by a backend function or manually.
            // For this implementation, we will use the email as the ID, which is not best practice
            // but simplifies things without a backend function to create auth users.
            const newDocRef = doc(firestore, "users", values.email);
            
            const createData = {
                 email: userData.email,
                 role: userData.role,
                 ...(userData.circonscriptionId && { circonscriptionId: userData.circonscriptionId }),
                 ...(userData.circonscriptionName && { circonscriptionName: userData.circonscriptionName }),
            };
            await setDoc(newDocRef, createData);

            toast({
                title: "Profil utilisateur créé",
                description: `Le profil pour ${values.email} a été créé. Créez le compte d'authentification correspondant dans la console Firebase.`,
            })
        }
        onClose(true);

    } catch (e: any) {
      setError(e.message || "Une erreur inconnue est survenue.")
    } finally {
      setIsSubmitting(false)
    }
  }
  
  const circonscriptionOptions = circonscriptions.map(c => ({ value: c.name, label: c.name }));

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose(false)}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>{user ? "Modifier" : "Créer"} un profil utilisateur</DialogTitle>
          <DialogDescription>
            {user
              ? "Modifiez les informations du profil de l'utilisateur."
              : "Créez un nouveau profil utilisateur. N'oubliez pas de créer le compte correspondant dans Firebase Authentication."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4 py-4">
          {error && (
            <Alert variant="destructive">
                <AlertTitle>Erreur</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="grid grid-cols-2 gap-4">
             <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" {...form.register("email")} placeholder="nom@example.com" disabled={!!user} />
                {form.formState.errors.email && <p className="text-xs text-destructive">{form.formState.errors.email.message}</p>}
            </div>
            <div className="space-y-2">
                <Label htmlFor="role">Rôle</Label>
                <Select value={form.watch('role')} onValueChange={(value) => form.setValue('role', value as UserRole)}>
                    <SelectTrigger id="role"><SelectValue /></SelectTrigger>
                    <SelectContent>
                        <SelectItem value="admin">Administrateur</SelectItem>
                        <SelectItem value="chefService">Chef de Service</SelectItem>
                        <SelectItem value="chefCirconscription">Chef de Circonscription</SelectItem>
                    </SelectContent>
                </Select>
            </div>
          </div>
          {form.watch('role') === 'chefCirconscription' && (
            <div className="space-y-2">
                <Label htmlFor="circonscriptionName">Circonscription</Label>
                <Combobox
                    options={circonscriptionOptions}
                    value={form.watch('circonscriptionName') || ''}
                    onValueChange={(value) => form.setValue('circonscriptionName', value)}
                    placeholder="Choisir une circonscription..."
                    searchPlaceholder="Rechercher..."
                    noResultsText="Aucune circonscription trouvée."
                />
                 {form.formState.errors.circonscriptionName && <p className="text-xs text-destructive">{form.formState.errors.circonscriptionName.message}</p>}
            </div>
        )}
          <DialogFooter className="pt-4">
            <Button type="button" variant="outline" onClick={() => onClose(false)} disabled={isSubmitting}>Annuler</Button>
            <Button type="submit" disabled={isSubmitting}>
               {isSubmitting ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> : null}
               {user ? "Enregistrer les modifications" : "Créer le profil"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
