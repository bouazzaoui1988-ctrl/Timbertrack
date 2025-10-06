"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { createUser, updateUser } from "@/ai/flows/user-management-flow";
import { LoaderCircle } from "lucide-react";
import type { Circonscription, UserProfile } from "@/lib/types";
import { DialogFooter } from "@/components/ui/dialog";

const userSchema = z.object({
  username: z.string().min(3, "Le nom d'utilisateur est requis"),
  email: z.string().email("Veuillez saisir une adresse e-mail valide."),
  password: z.string().optional(),
  role: z.enum(["admin", "chefService", "chefCirconscription"], { required_error: "Le rôle est requis." }),
  circonscriptionId: z.string().optional(),
}).refine(data => {
    if (data.role === 'chefCirconscription') {
        return !!data.circonscriptionId;
    }
    return true;
}, {
    message: "La circonscription est requise pour ce rôle.",
    path: ["circonscriptionId"],
});

type UserFormProps = {
    userToEdit: UserProfile | null;
    circonscriptions: Circonscription[];
    onFinished: () => void;
};

const circonscriptionOptions = [
    "Sidi ali Benyoub", 
    "Sidi Bel Abbes", 
    "Sfisef", 
    "Ras El Ma", 
    "Telagh", 
    "Merine"
];


export function UserForm({ userToEdit, circonscriptions, onFinished }: UserFormProps) {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const form = useForm<z.infer<typeof userSchema>>({
    resolver: zodResolver(userSchema),
    defaultValues: {
      username: userToEdit?.username || "",
      email: userToEdit?.email || "",
      password: "",
      role: userToEdit?.role,
      circonscriptionId: userToEdit?.circonscriptionId,
    },
  });
  
  const role = form.watch("role");

  async function onSubmit(values: z.infer<typeof userSchema>) {
    setIsSubmitting(true);
    
    // If the circonscription is selected by name, find its ID.
    let finalCirconscriptionId = values.circonscriptionId;
    if (values.role === 'chefCirconscription' && circonscriptions.some(c => c.name === values.circonscriptionId)) {
        finalCirconscriptionId = circonscriptions.find(c => c.name === values.circonscriptionId)?.id;
    }

    try {
        if (userToEdit) {
            // Update user
             if (values.password && values.password.length < 6) {
                toast({ title: "Erreur", description: "Le nouveau mot de passe doit comporter au moins 6 caractères.", variant: "destructive" });
                setIsSubmitting(false);
                return;
            }
            await updateUser({
                uid: userToEdit.id,
                username: values.username,
                role: values.role,
                circonscriptionId: finalCirconscriptionId,
            });
            toast({ title: "Utilisateur mis à jour avec succès" });
        } else {
            // Create user
             if (!values.password || values.password.length < 6) {
                toast({ title: "Erreur", description: "Le mot de passe est requis et doit comporter au moins 6 caractères.", variant: "destructive" });
                setIsSubmitting(false);
                return;
            }
            await createUser({
                email: values.email,
                password: values.password,
                username: values.username,
                role: values.role,
                circonscriptionId: finalCirconscriptionId,
            });
            toast({ title: "Utilisateur créé avec succès" });
        }
        onFinished();
    } catch (error: any) {
      console.error(error);
      toast({
        title: "Erreur",
        description: error.message || "Une erreur inconnue est survenue.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  // Find the circonscription name from its ID for the default value
  const defaultCirconscriptionName = circonscriptions.find(c => c.id === userToEdit?.circonscriptionId)?.name;

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
            control={form.control}
            name="username"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Nom d'utilisateur</FormLabel>
                <FormControl>
                    <Input placeholder="ali.ben" {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
        />
        <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                    <Input type="email" placeholder="nom@example.com" {...field} disabled={!!userToEdit} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
        />
        <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Mot de passe</FormLabel>
                <FormControl>
                    <Input type="password" placeholder={userToEdit ? "Laisser vide pour ne pas changer" : "••••••••"} {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
                control={form.control}
                name="role"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Rôle</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                            <SelectTrigger>
                                <SelectValue placeholder="Sélectionnez un rôle" />
                            </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                            <SelectItem value="admin">Administrateur</SelectItem>
                            <SelectItem value="chefService">Chef de Service</SelectItem>
                            <SelectItem value="chefCirconscription">Chef de Circonscription</SelectItem>
                        </SelectContent>
                    </Select>
                    <FormMessage />
                    </FormItem>
                )}
            />
            {role === 'chefCirconscription' && (
                <FormField
                    control={form.control}
                    name="circonscriptionId"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Circonscription</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={defaultCirconscriptionName}>
                                <FormControl>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Sélectionnez une circonscription" />
                                    </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    {circonscriptionOptions.map(c => (
                                        <SelectItem key={c} value={c}>{c}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <FormMessage />
                        </FormItem>
                    )}
                />
            )}
        </div>
        <DialogFooter>
             <Button type="button" variant="ghost" onClick={onFinished}>Annuler</Button>
             <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />}
              {userToEdit ? "Enregistrer les modifications" : "Créer l'utilisateur"}
            </Button>
        </DialogFooter>
      </form>
    </Form>
  );
}
