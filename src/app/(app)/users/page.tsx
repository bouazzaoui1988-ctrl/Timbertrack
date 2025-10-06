"use client";
import * as React from "react";
import { useRouter } from "next/navigation";
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { LoaderCircle } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";
import { collection, getDocs } from "firebase/firestore";
import type { UserProfile, Circonscription } from "@/lib/types";
import { UserForm } from "./components/user-form";
import { Badge } from "@/components/ui/badge";

export default function UsersPage() {
    const router = useRouter();
    const firestore = useFirestore();
    const { profile, isUserLoading } = useUser();

    const [allUsers, setAllUsers] = React.useState<UserProfile[]>([]);
    const [isLoadingUsers, setIsLoadingUsers] = React.useState(true);
    const [isFormOpen, setIsFormOpen] = React.useState(false);
    const [currentUser, setCurrentUser] = React.useState<UserProfile | null>(null);

    const circonscriptionsQuery = useMemoFirebase(() => 
        firestore ? collection(firestore, 'circonscriptions') : null,
        [firestore]
    );
    const { data: circonscriptions, isLoading: isLoadingCirconscriptions } = useCollection<Circonscription>(circonscriptionsQuery);

    React.useEffect(() => {
        if (!isUserLoading) {
            if (!profile || profile.role !== 'admin') {
                router.push('/dashboard');
            }
        }
    }, [profile, isUserLoading, router]);

    React.useEffect(() => {
        const fetchUsers = async () => {
            if (!firestore) return;
            setIsLoadingUsers(true);
            const querySnapshot = await getDocs(collection(firestore, "users"));
            const usersData = querySnapshot.docs.map(doc => {
                const data = doc.data();
                const circonscriptionName = circonscriptions?.find(c => c.id === data.circonscriptionId)?.name;
                return {
                    id: doc.id,
                    ...data,
                    circonscriptionName: circonscriptionName || data.circonscriptionName,
                } as UserProfile;
            });
            setAllUsers(usersData);
            setIsLoadingUsers(false);
        };

        if (!isLoadingCirconscriptions) {
            fetchUsers();
        }
    }, [firestore, isLoadingCirconscriptions, circonscriptions]);

    const handleEdit = (user: UserProfile) => {
        setCurrentUser(user);
        setIsFormOpen(true);
    };

    const handleAddNew = () => {
        setCurrentUser(null);
        setIsFormOpen(true);
    };

    const handleFormClose = (shouldRefetch: boolean) => {
        setIsFormOpen(false);
        setCurrentUser(null);
        if (shouldRefetch) {
           // This re-triggers the user fetch
           setIsLoadingCirconscriptions(true); 
           setTimeout(() => setIsLoadingCirconscriptions(false), 50);
        }
    };

    if (isUserLoading || isLoadingUsers || isLoadingCirconscriptions || !profile || profile.role !== 'admin') {
        return (
            <div className="flex h-[50vh] w-full items-center justify-center">
                <LoaderCircle className="h-10 w-10 animate-spin text-primary" />
            </div>
        );
    }
    
    return (
        <div className="space-y-4">
             <Card>
                <CardHeader className="flex flex-row items-center">
                    <div className="grid gap-2">
                        <CardTitle>Gestion des Utilisateurs</CardTitle>
                        <CardDescription>
                        Ajouter, modifier et gérer les comptes utilisateurs et leurs rôles.
                        </CardDescription>
                    </div>
                    <Button size="sm" className="ml-auto gap-1" onClick={handleAddNew}>
                        <PlusCircle className="h-4 w-4" />
                        Créer un utilisateur
                    </Button>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Email</TableHead>
                                <TableHead>Rôle</TableHead>
                                <TableHead>Circonscription</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {allUsers.map((user) => (
                                <TableRow key={user.id}>
                                    <TableCell className="font-medium">{user.email}</TableCell>
                                    <TableCell><Badge variant="outline">{user.role}</Badge></TableCell>
                                    <TableCell>{user.circonscriptionName || 'N/A'}</TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="outline" size="sm" onClick={() => handleEdit(user)}>
                                            Modifier
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            <UserForm
                isOpen={isFormOpen}
                onClose={handleFormClose}
                user={currentUser}
                circonscriptions={circonscriptions || []}
            />
        </div>
    );
}
