
"use client";

import * as React from "react";
import { PlusCircle, Pencil, Trash2 } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { useCollection, useFirestore, useMemoFirebase, useUser } from "@/firebase";
import { collection, doc, addDoc, updateDoc, deleteDoc, query, where } from "firebase/firestore";
import type { Convention, FicheNettoyage } from "@/lib/types";
import { Textarea } from "@/components/ui/textarea";

export default function NettoyagePage() {
  const firestore = useFirestore();
  const { user, profile, isUserLoading } = useUser();
  const { toast } = useToast();

  const [selectedConvention, setSelectedConvention] = React.useState<Convention | null>(null);
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [deleteDialog, setDeleteDialog] = React.useState(false);
  const [currentFiche, setCurrentFiche] = React.useState<FicheNettoyage | null>(null);
  
  const conventionsQuery = useMemoFirebase(() => {
    if (!firestore || isUserLoading || !profile) return null;

    let q = query(collection(firestore, 'conventions'));

    if (profile.role === 'chefCirconscription' && profile.circonscriptionId) {
        return query(q, where('circonscriptionId', '==', profile.circonscriptionId));
    }
    
    if (profile.role === 'admin' || profile.role === 'chefService') {
        return q;
    }

    return null;
  }, [firestore, profile, isUserLoading]);

  const { data: conventions } = useCollection<Convention>(conventionsQuery);

  const nettoyageQuery = useMemoFirebase(() => 
    firestore && selectedConvention ? query(collection(firestore, 'conventions', selectedConvention.id, 'nettoyage')) : null,
    [firestore, selectedConvention]
  );
  const { data: fichesNettoyage, refetch } = useCollection<FicheNettoyage>(nettoyageQuery);

  const canManageFiches = profile?.role === 'admin' || profile?.role === 'chefCirconscription';

  const handleOpenDialog = (fiche?: FicheNettoyage) => {
    setCurrentFiche(fiche || null);
    setDialogOpen(true);
  };
  
  const handleOpenDeleteDialog = (fiche: FicheNettoyage) => {
    setCurrentFiche(fiche);
    setDeleteDialog(true);
  }

  const handleDeleteFiche = async () => {
    if (!currentFiche || !selectedConvention || !firestore) return;
    await deleteDoc(doc(firestore, 'conventions', selectedConvention.id, 'nettoyage', currentFiche.id));
    toast({ title: "Fiche de nettoyage supprimée" });
    setDeleteDialog(false);
    setCurrentFiche(null);
    refetch();
  };

  const handleFormSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!firestore || !selectedConvention || !user?.email) return;
    
    const formData = new FormData(event.currentTarget);
    const data = {
      date: formData.get('date') as string,
      typeTravaux: formData.get('typeTravaux') as string,
      surface: parseFloat(formData.get('surface') as string),
      volumeDebritM3: parseFloat(formData.get('volumeDebritM3') as string),
      observations: formData.get('observations') as string,
      recordedBy: user.email,
      conventionId: selectedConvention.id,
    };
    
    if (currentFiche) { // Update
      await updateDoc(doc(firestore, 'conventions', selectedConvention.id, 'nettoyage', currentFiche.id), data);
      toast({ title: "Fiche mise à jour" });
    } else { // Add
      await addDoc(collection(firestore, 'conventions', selectedConvention.id, 'nettoyage'), data);
      toast({ title: "Fiche ajoutée" });
    }
    setDialogOpen(false);
    setCurrentFiche(null);
    refetch();
  };

  return (
    <div className="flex flex-col gap-4">
      <Card>
        <CardHeader>
          <CardTitle>Sélectionner une Convention</CardTitle>
          <CardDescription>Choisissez une convention pour gérer les travaux de nettoyage.</CardDescription>
        </CardHeader>
        <CardContent>
          <Select onValueChange={(value) => {
            const conv = conventions?.find(c => c.id === value);
            setSelectedConvention(conv || null);
          }}>
            <SelectTrigger className="w-[300px]">
              <SelectValue placeholder="Sélectionnez une convention" />
            </SelectTrigger>
            <SelectContent>
              {conventions?.map((convention) => (
                <SelectItem key={convention.id} value={convention.id}>
                  {convention.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader className="flex flex-row items-center">
          <div className="grid gap-2">
            <CardTitle>Fiches de Nettoyage</CardTitle>
            <CardDescription>
              {selectedConvention ? `Suivi pour la convention: ${selectedConvention.name}` : "Veuillez sélectionner une convention."}
            </CardDescription>
          </div>
          {canManageFiches && (
            <Button size="sm" className="ml-auto gap-1" disabled={!selectedConvention} onClick={() => handleOpenDialog()}>
              <PlusCircle className="h-3.5 w-3.5" />
              Ajouter une fiche
            </Button>
          )}
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Type de Travaux</TableHead>
                <TableHead>Surface (ha)</TableHead>
                <TableHead>Volume Débris (m³)</TableHead>
                <TableHead>Observations</TableHead>
                {canManageFiches && <TableHead>Actions</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {selectedConvention && fichesNettoyage && fichesNettoyage.length > 0 ? (
                fichesNettoyage.map((fiche) => (
                  <TableRow key={fiche.id}>
                    <TableCell>{fiche.date}</TableCell>
                    <TableCell>{fiche.typeTravaux}</TableCell>
                    <TableCell>{fiche.surface}</TableCell>
                    <TableCell>{fiche.volumeDebritM3}</TableCell>
                    <TableCell>{fiche.observations}</TableCell>
                    {canManageFiches && (
                      <TableCell>
                        <div className="flex gap-2">
                          <Button variant="ghost" size="icon" onClick={() => handleOpenDialog(fiche)}><Pencil className="h-4 w-4" /></Button>
                          <Button variant="ghost" size="icon" className="text-destructive" onClick={() => handleOpenDeleteDialog(fiche)}><Trash2 className="h-4 w-4" /></Button>
                        </div>
                      </TableCell>
                    )}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={canManageFiches ? 6 : 5} className="text-center">
                    {selectedConvention ? "Aucune fiche de nettoyage pour cette convention." : "Veuillez sélectionner une convention."}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{currentFiche ? "Modifier" : "Nouvelle"} Fiche de Nettoyage</DialogTitle>
            <DialogDescription>Remplissez les détails pour la convention "{selectedConvention?.name}".</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleFormSubmit} className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="date">Date</Label>
                    <Input id="date" name="date" type="date" defaultValue={currentFiche?.date} required />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="typeTravaux">Type de Travaux</Label>
                    <Input id="typeTravaux" name="typeTravaux" defaultValue={currentFiche?.typeTravaux} placeholder="Ex: Débroussaillage, brûlage..." required />
                </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="surface">Surface (ha)</Label>
                    <Input id="surface" name="surface" type="number" step="0.01" defaultValue={currentFiche?.surface ?? ''} required />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="volumeDebritM3">Volume Débris (m³)</Label>
                    <Input id="volumeDebritM3" name="volumeDebritM3" type="number" step="0.01" defaultValue={currentFiche?.volumeDebritM3 ?? ''} required />
                </div>
            </div>
            <div className="space-y-2">
                <Label htmlFor="observations">Observations</Label>
                <Textarea id="observations" name="observations" defaultValue={currentFiche?.observations} placeholder="Notes additionnelles..." />
            </div>
            <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Annuler</Button>
                <Button type="submit">Enregistrer</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      
      {/* Delete Dialog */}
      <Dialog open={deleteDialog} onOpenChange={setDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Supprimer la fiche ?</DialogTitle>
            <DialogDescription>Êtes-vous sûr de vouloir supprimer cette fiche de nettoyage ? Cette action est irréversible.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialog(false)}>Annuler</Button>
            <Button variant="destructive" onClick={handleDeleteFiche}>Supprimer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
