
"use client";

import * as React from "react";
import { PlusCircle, Pencil, Trash2, AreaChart, Shovel, Trees, Users } from "lucide-react";
import { useForm, useFieldArray, Controller } from "react-hook-form";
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
import type { Convention, FicheNettoyage, MaterielNettoyage, Lot } from "@/lib/types";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";

const materielSchema = z.object({
  type: z.string().min(1, "Le type est requis."),
  nombre: z.number().min(1, "Le nombre doit être au moins 1."),
});

const ficheNettoyageSchema = z.object({
  date: z.string().min(1, "La date est requise."),
  lotId: z.string().min(1, "Le lot est requis."),
  typeTravaux: z.string().min(1, "Le type de travaux est requis."),
  surface: z.coerce.number().min(0, "La surface ne peut être négative."),
  volumeDebritM3: z.coerce.number().min(0, "Le volume ne peut être négatif."),
  observations: z.string().optional(),
  nombreOuvriers: z.coerce.number().min(0, "Le nombre d'ouvriers ne peut être négatif."),
  nombreBucherons: z.coerce.number().min(0, "Le nombre de bûcherons ne peut être négatif."),
  materiels: z.array(materielSchema).optional(),
});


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
  
  const lotsQuery = useMemoFirebase(() => 
    firestore && selectedConvention ? query(collection(firestore, 'conventions', selectedConvention.id, 'lots')) : null,
    [firestore, selectedConvention]
  );
  const { data: lots } = useCollection<Lot>(lotsQuery);

  const nettoyageQuery = useMemoFirebase(() => 
    firestore && selectedConvention ? query(collection(firestore, 'conventions', selectedConvention.id, 'nettoyage')) : null,
    [firestore, selectedConvention]
  );
  const { data: fichesNettoyage, refetch } = useCollection<FicheNettoyage>(nettoyageQuery);

  const canManageFiches = profile?.role === 'admin' || profile?.role === 'chefCirconscription';

  const getLotNumero = (lotId: string) => {
    return lots?.find(l => l.id === lotId)?.numero || 'Inconnu';
  }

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

  const handleFormSubmit = async (data: z.infer<typeof ficheNettoyageSchema>) => {
    if (!firestore || !selectedConvention || !user?.email) return;

    const finalData = {
        ...data,
        recordedBy: user.email,
        conventionId: selectedConvention.id,
        materiels: data.materiels || [],
    };
    
    if (currentFiche) { // Update
      await updateDoc(doc(firestore, 'conventions', selectedConvention.id, 'nettoyage', currentFiche.id), finalData);
      toast({ title: "Fiche mise à jour" });
    } else { // Add
      await addDoc(collection(firestore, 'conventions', selectedConvention.id, 'nettoyage'), finalData);
      toast({ title: "Fiche ajoutée" });
    }
    setDialogOpen(false);
    setCurrentFiche(null);
    refetch();
  };
  
  const conventionStats = React.useMemo(() => {
    if (!fichesNettoyage) return null;
    return fichesNettoyage.reduce((acc, fiche) => {
        acc.totalSurface += fiche.surface || 0;
        acc.totalVolumeDebrit += fiche.volumeDebritM3 || 0;
        acc.totalPersonnel += (fiche.nombreOuvriers || 0) + (fiche.nombreBucherons || 0);
        return acc;
    }, {
        totalFiches: fichesNettoyage.length,
        totalSurface: 0,
        totalVolumeDebrit: 0,
        totalPersonnel: 0,
    });
  }, [fichesNettoyage]);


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
      
      {selectedConvention && conventionStats && (
        <Card>
            <CardHeader>
                <CardTitle>Statistiques de Nettoyage</CardTitle>
                <CardDescription>Résumé des travaux pour la convention: {selectedConvention.name}</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Fiches Enregistrées</CardTitle>
                        <Trees className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{conventionStats.totalFiches}</div>
                        <p className="text-xs text-muted-foreground">Total des fiches de nettoyage</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Surface Nettoyée</CardTitle>
                        <AreaChart className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{conventionStats.totalSurface.toFixed(2)} ha</div>
                        <p className="text-xs text-muted-foreground">Surface totale cumulée</p>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Débris Évacués</CardTitle>
                        <Shovel className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{conventionStats.totalVolumeDebrit.toFixed(2)} m³</div>
                        <p className="text-xs text-muted-foreground">Volume total de débris</p>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Journées-Hommes</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{conventionStats.totalPersonnel}</div>
                        <p className="text-xs text-muted-foreground">Total ouvriers et bûcherons</p>
                    </CardContent>
                </Card>
            </CardContent>
        </Card>
      )}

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
                <TableHead>Lot</TableHead>
                <TableHead>Type de Travaux</TableHead>
                <TableHead>Détails</TableHead>
                <TableHead>Observations</TableHead>
                {canManageFiches && <TableHead>Actions</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {selectedConvention && fichesNettoyage && fichesNettoyage.length > 0 ? (
                fichesNettoyage.map((fiche) => (
                  <TableRow key={fiche.id}>
                    <TableCell>{fiche.date}</TableCell>
                    <TableCell><Badge variant="outline">{getLotNumero(fiche.lotId)}</Badge></TableCell>
                    <TableCell>{fiche.typeTravaux}</TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-2">
                        <p><strong>Surface:</strong> {fiche.surface} ha</p>
                        <p><strong>Débris:</strong> {fiche.volumeDebritM3} m³</p>
                        <p><strong>Ouvriers:</strong> {fiche.nombreOuvriers}</p>
                        <p><strong>Bûcherons:</strong> {fiche.nombreBucherons}</p>
                        {fiche.materiels && fiche.materiels.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            <strong>Matériel:</strong>
                            {fiche.materiels.map((m, i) => <Badge key={i} variant="secondary">{m.type}: {m.nombre}</Badge>)}
                          </div>
                        )}
                      </div>
                    </TableCell>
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
      {dialogOpen && (
        <FicheNettoyageForm
          isOpen={dialogOpen}
          onClose={() => setDialogOpen(false)}
          onSubmit={handleFormSubmit}
          fiche={currentFiche}
          conventionName={selectedConvention?.name}
          lots={lots || []}
        />
      )}
      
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


// Form Component
function FicheNettoyageForm({ isOpen, onClose, onSubmit, fiche, conventionName, lots }: {
  isOpen: boolean,
  onClose: () => void,
  onSubmit: (data: z.infer<typeof ficheNettoyageSchema>) => void,
  fiche: FicheNettoyage | null,
  conventionName?: string,
  lots: Lot[],
}) {

  const form = useForm<z.infer<typeof ficheNettoyageSchema>>({
    resolver: zodResolver(ficheNettoyageSchema),
    defaultValues: {
      date: fiche?.date || "",
      lotId: fiche?.lotId || "",
      typeTravaux: fiche?.typeTravaux || "",
      surface: fiche?.surface || 0,
      volumeDebritM3: fiche?.volumeDebritM3 || 0,
      observations: fiche?.observations || "",
      nombreOuvriers: fiche?.nombreOuvriers || 0,
      nombreBucherons: fiche?.nombreBucherons || 0,
      materiels: fiche?.materiels || [],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "materiels",
  });

  const materielOptions = ["Tracteur", "Camion", "Case"];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>{fiche ? "Modifier" : "Nouvelle"} Fiche de Nettoyage</DialogTitle>
            <DialogDescription>Remplissez les détails pour la convention "{conventionName}".</DialogDescription>
          </DialogHeader>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="date">Date</Label>
                    <Input id="date" type="date" {...form.register("date")} />
                    {form.formState.errors.date && <p className="text-destructive text-xs">{form.formState.errors.date.message}</p>}
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="lotId">Lot</Label>
                    <Controller
                      control={form.control}
                      name="lotId"
                      render={({ field }) => (
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <SelectTrigger><SelectValue placeholder="Choisir un lot..." /></SelectTrigger>
                            <SelectContent>
                                {lots.map(l => <SelectItem key={l.id} value={l.id}>{l.numero}</SelectItem>)}
                            </SelectContent>
                        </Select>
                      )}
                    />
                     {form.formState.errors.lotId && <p className="text-destructive text-xs">{form.formState.errors.lotId.message}</p>}
                </div>
            </div>
            <div className="space-y-2">
                <Label htmlFor="typeTravaux">Type de Travaux</Label>
                <Input id="typeTravaux" placeholder="Ex: Débroussaillage..." {...form.register("typeTravaux")} />
                 {form.formState.errors.typeTravaux && <p className="text-destructive text-xs">{form.formState.errors.typeTravaux.message}</p>}
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="surface">Surface (ha)</Label>
                    <Input id="surface" type="number" step="0.01" {...form.register("surface")} />
                    {form.formState.errors.surface && <p className="text-destructive text-xs">{form.formState.errors.surface.message}</p>}
                </div>
                <div className="space-y-2">
                    <Label htmlFor="volumeDebritM3">Volume Débris (m³)</Label>
                    <Input id="volumeDebritM3" type="number" step="0.01" {...form.register("volumeDebritM3")} />
                    {form.formState.errors.volumeDebritM3 && <p className="text-destructive text-xs">{form.formState.errors.volumeDebritM3.message}</p>}
                </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="nombreOuvriers">Nombre d'ouvriers</Label>
                    <Input id="nombreOuvriers" type="number" {...form.register("nombreOuvriers")} />
                    {form.formState.errors.nombreOuvriers && <p className="text-destructive text-xs">{form.formState.errors.nombreOuvriers.message}</p>}
                </div>
                <div className="space-y-2">
                    <Label htmlFor="nombreBucherons">Nombre de bûcherons</Label>
                    <Input id="nombreBucherons" type="number" {...form.register("nombreBucherons")} />
                    {form.formState.errors.nombreBucherons && <p className="text-destructive text-xs">{form.formState.errors.nombreBucherons.message}</p>}
                </div>
            </div>

            <div className="space-y-2">
                <Label>Observations</Label>
                <Textarea id="observations" placeholder="Notes additionnelles..." {...form.register("observations")} />
            </div>

            <div className="space-y-4 pt-4 border-t">
                <Label>Matériel Utilisé</Label>
                <ScrollArea className="max-h-40">
                  {fields.map((field, index) => (
                    <div key={field.id} className="flex items-center gap-2 mb-2 p-2 border rounded-md">
                      <div className="flex-1 space-y-2">
                          <Label htmlFor={`materiels.${index}.type`}>Type</Label>
                           <Controller
                              control={form.control}
                              name={`materiels.${index}.type`}
                              render={({ field }) => (
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <SelectTrigger><SelectValue placeholder="Choisir un type..." /></SelectTrigger>
                                    <SelectContent>
                                        {materielOptions.map(opt => <SelectItem key={opt} value={opt}>{opt}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                              )}
                            />
                      </div>
                      <div className="flex-1 space-y-2">
                          <Label htmlFor={`materiels.${index}.nombre`}>Nombre</Label>
                          <Input
                              type="number"
                              {...form.register(`materiels.${index}.nombre`, { valueAsNumber: true })}
                          />
                      </div>
                      <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)} className="self-end">
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  ))}
                </ScrollArea>
                <Button type="button" variant="outline" size="sm" onClick={() => append({ type: '', nombre: 1 })}>
                  <PlusCircle className="h-4 w-4 mr-2" /> Ajouter du matériel
                </Button>
            </div>

            <DialogFooter>
                <Button type="button" variant="outline" onClick={onClose}>Annuler</Button>
                <Button type="submit">Enregistrer</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
  )
}
