"use client";

import * as React from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
import { createUser } from "@/ai/flows/user-management-flow";
import { LoaderCircle, PlusCircle } from "lucide-react";
import type { Circonscription, UserProfile } from "@/lib/types";
import { useCollection, useFirestore } from "@/firebase";
import { collection } from "firebase/firestore";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

const userSchema = z.object({
  username: z.string().min(3, "Le nom d'utilisateur est requis"),
  email: z.string().email("Veuillez saisir une adresse e-mail valide."),
  password: z.string().min(6, "Le mot de passe doit comporter au moins 6 caractères."),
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

export function UserManagement() {
  const { toast } = useToast();
  const firestore = useFirestore();
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const { data: users, isLoading: isLoadingUsers } = useCollection<UserProfile>(firestore ? collection(firestore, 'users') : null);
  const { data: circonscriptions, isLoading: isLoadingCirconscriptions } = useCollection<Circonscription>(firestore ? collection(firestore, 'circonscriptions') : null);

  const form = useForm<z.infer<typeof userSchema>>({
    resolver: zodResolver(userSchema),
    defaultValues: {
      username: "",
      email: "",
      password: "",
    },
  });
  
  const role = form.watch("role");

  async function onSubmit(values: z.infer<typeof userSchema>) {
    setIsSubmitting(true);
    try {
      const result = await createUser(values);
      toast({
        title: "Utilisateur créé avec succès",
        description: `L'utilisateur ${result.email} a été créé avec le rôle ${result.role}.`,
      });
      form.reset();
    } catch (error: any) {
      console.error(error);
      toast({
        title: "Erreur lors de la création",
        description: error.message || "Une erreur inconnue est survenue.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  const getCirconscriptionName = (id: string) => {
    return circonscriptions?.find(c => c.id === id)?.name || "N/A";
  }

  return (
    <>
    <Card>
      <CardHeader>
        <CardTitle>Ajouter un Nouvel Utilisateur</CardTitle>
        <CardDescription>
          Créez un compte pour un nouvel utilisateur et assignez-lui un rôle.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
                            <Input type="email" placeholder="nom@example.com" {...field} />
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
                            <Input type="password" placeholder="••••••••" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                />
            </div>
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
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Sélectionnez une circonscription" />
                                        </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        {isLoadingCirconscriptions ? <SelectItem value="loading" disabled>Chargement...</SelectItem> :
                                        circonscriptions?.map(c => (
                                            <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                )}
            </div>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> : <PlusCircle className="mr-2 h-4 w-4" />}
              Créer l'utilisateur
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>

    <Card>
      <CardHeader>
        <CardTitle>Utilisateurs Existants</CardTitle>
        <CardDescription>Liste des utilisateurs enregistrés dans le système.</CardDescription>
      </CardHeader>
      <CardContent>
         <Table>
            <TableHeader>
                <TableRow>
                    <TableHead>Nom d'utilisateur</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Rôle</TableHead>
                    <TableHead>Circonscription</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {isLoadingUsers ? (
                    <TableRow><TableCell colSpan={4} className="text-center"><LoaderCircle className="mx-auto h-6 w-6 animate-spin" /></TableCell></TableRow>
                ) : (
                    users?.map(user => (
                        <TableRow key={user.id}>
                            <TableCell>{user.username}</TableCell>
                            <TableCell>{user.email}</TableCell>
                            <TableCell><Badge>{user.role}</Badge></TableCell>
                            <TableCell>{user.circonscriptionId ? getCirconscriptionName(user.circonscriptionId) : 'N/A'}</TableCell>
                        </TableRow>
                    ))
                )}
            </TableBody>
         </Table>
      </CardContent>
    </Card>
    </>
  );
}
