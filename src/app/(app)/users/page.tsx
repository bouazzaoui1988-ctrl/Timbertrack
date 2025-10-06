"use client";

import * as React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { LoaderCircle, PlusCircle, Trash2, Pencil } from "lucide-react";
import type { Circonscription, UserProfile } from "@/lib/types";
import { useCollection, useFirestore, useUser, useMemoFirebase } from "@/firebase";
import { collection, doc, query, deleteDoc } from "firebase/firestore";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { useRouter } from "next/navigation";
import { UserForm } from "./components/user-form";
import { deleteUser } from "@/ai/flows/user-management-flow";

const ADMIN_EMAILS = ["bouazzaoui1988@gmail.com", "bouazzaoui1988@hotmail.com"];

export default function UsersPage() {
  const { toast } = useToast();
  const firestore = useFirestore();
  const router = useRouter();
  const { user: currentUser, isUserLoading } = useUser();
  
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [userToEdit, setUserToEdit] = React.useState<UserProfile | null>(null);
  const [userToDelete, setUserToDelete] = React.useState<UserProfile | null>(null);

  const usersQuery = useMemoFirebase(() =>
    firestore ? collection(firestore, 'users') : null,
    [firestore]
  );
  const { data: users, isLoading: isLoadingUsers } = useCollection<UserProfile>(usersQuery);
  
  const circonscriptionsQuery = useMemoFirebase(() =>
      firestore ? collection(firestore, 'circonscriptions') : null,
      [firestore]
  );
  const { data: circonscriptions, isLoading: isLoadingCirconscriptions } = useCollection<Circonscription>(circonscriptionsQuery);

  React.useEffect(() => {
    if (!isUserLoading && (!currentUser || !currentUser.email || !ADMIN_EMAILS.includes(currentUser.email))) {
      router.push('/dashboard');
    }
  }, [currentUser, isUserLoading, router]);

  const handleOpenDialog = (user?: UserProfile) => {
    setUserToEdit(user || null);
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setUserToEdit(null);
    setDialogOpen(false);
  };

  const handleDelete = async () => {
    if (!firestore || !userToDelete) return;
    try {
      await deleteUser({ uid: userToDelete.id });
      toast({ title: "Utilisateur supprimé" });
    } catch (error: any) {
      toast({ title: "Erreur", description: error.message, variant: "destructive" });
    } finally {
      setUserToDelete(null);
    }
  };

  const getCirconscriptionName = (id?: string) => {
    if (!id) return 'N/A';
    return circonscriptions?.find(c => c.id === id)?.name || "Inconnue";
  };
  
  const isLoading = isUserLoading || isLoadingUsers || isLoadingCirconscriptions;

  if (isLoading || !currentUser || !currentUser.email || !ADMIN_EMAILS.includes(currentUser.email)) {
     return (
      <div className="flex min-h-[50vh] w-full items-center justify-center">
        <LoaderCircle className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <div>
            <CardTitle>Gestion des Utilisateurs</CardTitle>
            <CardDescription>
              Ajouter, modifier ou supprimer des utilisateurs du système.
            </CardDescription>
          </div>
          <Button size="sm" onClick={() => handleOpenDialog()}>
            <PlusCircle className="mr-2 h-4 w-4" />
            Ajouter un utilisateur
          </Button>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nom d'utilisateur</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Rôle</TableHead>
                <TableHead>Circonscription</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoadingUsers ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center">
                    <LoaderCircle className="mx-auto h-6 w-6 animate-spin" />
                  </TableCell>
                </TableRow>
              ) : (
                users?.map(user => (
                  <TableRow key={user.id}>
                    <TableCell>{user.username}</TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>
                      <Badge>{user.role}</Badge>
                    </TableCell>
                    <TableCell>
                      {getCirconscriptionName(user.circonscriptionId)}
                    </TableCell>
                    <TableCell className="text-right">
                       <Button variant="ghost" size="icon" onClick={() => handleOpenDialog(user)}>
                          <Pencil className="h-4 w-4" />
                       </Button>
                       <Button variant="ghost" size="icon" onClick={() => setUserToDelete(user)} disabled={user.email ? ADMIN_EMAILS.includes(user.email) : false}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                       </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      
      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
            <DialogHeader>
                <DialogTitle>{userToEdit ? "Modifier l'utilisateur" : "Ajouter un nouvel utilisateur"}</DialogTitle>
                <DialogDescription>
                    Gérez les informations et les accès de l'utilisateur.
                </DialogDescription>
            </DialogHeader>
            <UserForm 
                userToEdit={userToEdit}
                circonscriptions={circonscriptions || []}
                onFinished={handleCloseDialog}
            />
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!userToDelete} onOpenChange={(open) => !open && setUserToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Êtes-vous sûr ?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette action est irréversible. L'utilisateur "{userToDelete?.username}" sera définitivement supprimé.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90">
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
