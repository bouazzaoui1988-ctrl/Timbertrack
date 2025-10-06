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
import { createUser, updateUser } from "@/ai/flows/user-management-flow"
import type { UserProfile, UserRole, Circonscription } from "@/lib/types"
import { Combobox } from "@/components/ui/combobox"

const userSchema = z.object({
  email: z.string().email("Adresse e-mail invalide."),
  password: z.string().min(8, "Le mot de passe doit comporter au moins 8 caractères.").optional().or(z.literal('')),
  role: z.enum(["admin", "chefService", "chefCirconscription"]),
  circonscriptionName: z.string().optional(),
})

interface UserFormProps {
  isOpen: boolean
  onClose: (shouldRefetch: boolean) => void
  user: UserProfile | null
  circonscriptions: Circonscription[]
}

export function UserForm({ isOpen, onClose, user, circonscriptions }: UserFormProps) {
  const { toast } = useToast()
  const [error, setError] = React.useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = React.useState(false)

  const form = useForm<z.infer<typeof userSchema>>({
    resolver: zodResolver(userSchema),
    defaultValues: {
      email: user?.email || "",
      password: "",
      role: user?.role || "chefService",
      circonscriptionName: user?.circonscriptionName || "",
    },
  })
  
  const selectedRole = form.watch("role");

  React.useEffect(() => {
    // Reset form when user prop changes
    form.reset({
      email: user?.email || "",
      password: "",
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
    setError(null)
    setIsSubmitting(true)

    // Password validation for new users
    if (!user && !values.password) {
        form.setError("password", { message: "Le mot de passe est requis pour un nouvel utilisateur." });
        setIsSubmitting(false);
        return;
    }
    
    // Clear circonscription if role is not chefCirconscription
    const finalValues = {
        ...values,
        circonscriptionName: values.role === 'chefCirconscription' ? values.circonscriptionName : undefined,
    }

    try {
      let result;
      if (user) {
        // Update user
        result = await updateUser({
          uid: user.id,
          email: finalValues.email,
          password: finalValues.password || undefined, // Send password only if it's not empty
          role: finalValues.role as UserRole,
          circonscriptionName: finalValues.circonscriptionName,
        })
      } else {
        // Create user
         result = await createUser({
          email: finalValues.email,
          password: finalValues.password!, // Already validated above
          role: finalValues.role as UserRole,
          circonscriptionName: finalValues.circonscriptionName,
        })
      }

      if (result.error) {
        setError(result.error);
      } else {
         toast({
            title: user ? "Utilisateur mis à jour" : "Utilisateur créé",
            description: `Le compte pour ${values.email} a été ${user ? 'mis à jour' : 'créé'}.`,
         })
        onClose(true)
      }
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
          <DialogTitle>{user ? "Modifier" : "Créer"} un utilisateur</DialogTitle>
          <DialogDescription>
            {user
              ? "Modifiez les informations de l'utilisateur."
              : "Créez un nouveau compte et assignez-lui un rôle."}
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
                <Label htmlFor="password">Mot de passe</Label>
                <Input id="password" type="password" {...form.register("password")} placeholder={user ? "Laisser vide pour ne pas changer" : "••••••••"} />
                 {form.formState.errors.password && <p className="text-xs text-destructive">{form.formState.errors.password.message}</p>}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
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
          </div>
          <DialogFooter className="pt-4">
            <Button type="button" variant="outline" onClick={() => onClose(false)} disabled={isSubmitting}>Annuler</Button>
            <Button type="submit" disabled={isSubmitting}>
               {isSubmitting ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> : null}
               {user ? "Enregistrer les modifications" : "Créer l'utilisateur"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
