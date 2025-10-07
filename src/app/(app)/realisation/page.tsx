
"use client";

import * as React from "react";
import { PlusCircle, ChevronsUpDown, Trash2, Pencil } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { FicheNavette, Convention, Lot, VolumeExploiteDetail } from "@/lib/types";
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
import { useToast } from "@/hooks/use-toast";
import { useCollection, useFirestore, useMemoFirebase, useUser } from "@/firebase";
import { addDoc, collection, query, doc, updateDoc, deleteDoc, writeBatch, getDocs, where } from "firebase/firestore";
import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Combobox } from "@/components/ui/combobox";


export default function RealisationPage() {
  const firestore = useFirestore();
  const { user, profile, isUserLoading } = useUser();

  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [deleteDialog, setDeleteDialog] = React.useState(false);
  const [currentFiche, setCurrentFiche] = React.useState<FicheNavette | null>(null);
  const [selectedConvention, setSelectedConvention] = React.useState<Convention | null>(null);

  const conventionsQuery = useMemoFirebase(() => {
    if (!firestore || isUserLoading || !profile) return null;

    let q = query(collection(firestore, 'conventions'));

    if (profile.role === 'chefCirconscription' && profile.circonscriptionId) {
        return query(q, where('circonscriptionId', '==', profile.circonscriptionId));
    }
    
    if (profile.role === 'admin' || profile.role === 'chefService') {
        return q;
    }

    return null; // Return null if no valid role to prevent fetching all data
  }, [firestore, profile, isUserLoading]);

  const { data: conventions, isLoading: isLoadingConventions } = useCollection<Convention>(conventionsQuery);


  const lotsQuery = useMemoFirebase(() => 
    firestore && selectedConvention ? query(collection(firestore, 'conventions', selectedConvention.id, 'lots')) : null,
    [firestore, selectedConvention]
  );
  const { data: rawLots } = useCollection<Lot>(lotsQuery);

  const lots = React.useMemo(() => {
    if (!rawLots) return [];
    if (profile?.role === 'chefCirconscription' && profile.communes) {
        const userCommunes = new Set(profile.communes);
        return rawLots.filter(lot => userCommunes.has(lot.commune));
    }
    return rawLots;
  }, [rawLots, profile]);

  const realisationsQuery = useMemoFirebase(() => 
    firestore && selectedConvention ? query(collection(firestore, 'conventions', selectedConvention.id, 'realisations')) : null,
    [firestore, selectedConvention]
  );
  const { data: rawFichesNavettes } = useCollection<FicheNavette>(realisationsQuery);

  const visibleLotIds = React.useMemo(() => new Set(lots.map(l => l.id)), [lots]);

  const fichesNavettes = React.useMemo(() => {
    if (!rawFichesNavettes) return [];
    return rawFichesNavettes.filter(fiche => fiche.volumes.some(v => visibleLotIds.has(v.lotId)));
  }, [rawFichesNavettes, visibleLotIds]);

  const getLotNumero = (lotId: string) => rawLots?.find(l => l.id === lotId)?.numero || 'Inconnu';
  
  const handleOpenDialog = (fiche?: FicheNavette) => {
    setCurrentFiche(fiche || null);
    setDialogOpen(true);
  }

  const handleOpenDeleteDialog = (fiche: FicheNavette) => {
    setCurrentFiche(fiche);
    setDeleteDialog(true);
  }

  const handleDeleteFiche = async () => {
    if (!currentFiche || !selectedConvention || !firestore) return;

    const batch = writeBatch(firestore);
    
    // Delete the fiche itself
    const ficheRef = doc(firestore, 'conventions', selectedConvention.id, 'realisations', currentFiche.id);
    batch.delete(ficheRef);
    
    // Delete from the index
    const indexQuery = query(collection(firestore, 'ficheNavetteIndex'), where("numero", "==", currentFiche.numeroFicheNavette));
    const indexSnap = await getDocs(indexQuery);
    indexSnap.forEach(doc => batch.delete(doc.ref));

    await batch.commit();
    
    setDeleteDialog(false);
    setCurrentFiche(null);
  }

  const conventionTotals = React.useMemo(() => {
    if (!fichesNavettes) {
      return {
        totalBO: 0,
        totalBI: 0,
        totalBC: 0,
        totalPerches: 0,
        totalPerchettes: 0,
        ficheCount: 0,
      };
    }
    
    const allVolumes = fichesNavettes.flatMap(f => f.volumes);

    return {
      totalBO: allVolumes.reduce((acc, v) => acc + (v.volumeBoisOeuvreM3 || 0), 0),
      totalBI: allVolumes.reduce((acc, v) => acc + (v.volumeBoisIndustrieM3 || 0), 0),
      totalBC: allVolumes.reduce((acc, v) => acc + (v.volumeBoisChauffageStere || 0), 0),
      totalPerches: allVolumes.reduce((acc, v) => acc + (v.nombrePerches || 0), 0),
      totalPerchettes: allVolumes.reduce((acc, v) => acc + (v.nombrePerchettes || 0), 0),
      ficheCount: fichesNavettes.length,
    };
  }, [fichesNavettes]);

  const cardTitle = profile?.role === 'chefCirconscription' && profile.circonscriptionName 
    ? `Sélectionner une Convention de ${profile.circonscriptionName}`
    : "Sélectionner une Convention";
    
  const canManageFiches = profile?.role === 'admin' || profile?.role === 'chefCirconscription';
  
  return (
    <div className="flex flex-col gap-4">
        <Card>
            <CardHeader>
                <CardTitle>{cardTitle}</CardTitle>
                <CardDescription>Choisissez une convention pour voir ou ajouter des fiches navettes.</CardDescription>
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

        {selectedConvention && (
          <Card>
            <CardHeader>
              <CardTitle>Résumé des réalisations pour: {selectedConvention.name}</CardTitle>
              <CardDescription>Volume total exploité pour la convention sélectionnée.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-3 lg:grid-cols-6">
                <div className="flex flex-col items-center justify-center p-4 border rounded-lg bg-muted/50">
                    <p className="text-sm font-medium text-muted-foreground">Fiches Navettes</p>
                    <p className="text-2xl font-bold">{conventionTotals.ficheCount}</p>
                </div>
                 <div className="flex flex-col items-center justify-center p-4 border rounded-lg">
                    <p className="text-sm font-medium text-muted-foreground">Vol. BO (m³)</p>
                    <p className="text-2xl font-bold">{conventionTotals.totalBO.toFixed(2)}</p>
                </div>
                <div className="flex flex-col items-center justify-center p-4 border rounded-lg">
                    <p className="text-sm font-medium text-muted-foreground">Vol. BI (m³)</p>
                    <p className="text-2xl font-bold">{conventionTotals.totalBI.toFixed(2)}</p>
                </div>
                 <div className="flex flex-col items-center justify-center p-4 border rounded-lg">
                    <p className="text-sm font-medium text-muted-foreground">Vol. BC (st)</p>
                    <p className="text-2xl font-bold">{conventionTotals.totalBC.toFixed(1)}</p>
                </div>
                 <div className="flex flex-col items-center justify-center p-4 border rounded-lg">
                    <p className="text-sm font-medium text-muted-foreground">Perches (U)</p>
                    <p className="text-2xl font-bold">{conventionTotals.totalPerches}</p>
                </div>
                 <div className="flex flex-col items-center justify-center p-4 border rounded-lg">
                    <p className="text-sm font-medium text-muted-foreground">Perchettes (U)</p>
                    <p className="text-2xl font-bold">{conventionTotals.totalPerchettes}</p>
                </div>
            </CardContent>
          </Card>
        )}

        <Card>
        <CardHeader className="flex flex-row items-center">
            <div className="grid gap-2">
            <CardTitle>Fiches Navettes</CardTitle>
            <CardDescription>
                {selectedConvention ? `Suivi pour la convention: ${selectedConvention.name}. Total: ${fichesNavettes?.length || 0} fiches.` : "Veuillez sélectionner une convention."}
            </CardDescription>
            </div>
            {canManageFiches && (
              <Button size="sm" className="ml-auto gap-1" disabled={!selectedConvention} onClick={() => handleOpenDialog()}>
                  <PlusCircle className="h-3.5 w-3.5" />
                  <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                  Ajouter une fiche
                  </span>
              </Button>
            )}
        </CardHeader>
        <CardContent>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>N° Fiche</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Lots</TableHead>
                        <TableHead className="text-right">Vol. BO (m³)</TableHead>
                        <TableHead className="text-right">Vol. BI (m³)</TableHead>
                        <TableHead className="text-right">Vol. BC (st)</TableHead>
                        <TableHead className="text-right">Perches</TableHead>
                        <TableHead className="text-right">Perchettes</TableHead>
                        <TableHead className="text-right">Vol. Global (m³+st)</TableHead>
                        {canManageFiches && <TableHead>Actions</TableHead>}
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {selectedConvention && fichesNavettes && fichesNavettes.length > 0 ? (
                        fichesNavettes.map((fiche) => {
                            const totalBO = fiche.volumes.reduce((acc, v) => acc + (v.volumeBoisOeuvreM3 || 0), 0);
                            const totalBI = fiche.volumes.reduce((acc, v) => acc + (v.volumeBoisIndustrieM3 || 0), 0);
                            const totalBC = fiche.volumes.reduce((acc, v) => acc + (v.volumeBoisChauffageStere || 0), 0);
                            const totalPerches = fiche.volumes.reduce((acc, v) => acc + (v.nombrePerches || 0), 0);
                            const totalPerchettes = fiche.volumes.reduce((acc, v) => acc + (v.nombrePerchettes || 0), 0);
                            const totalGlobal = totalBO + totalBI + totalBC;

                            return (
                                <TableRow key={fiche.id}>
                                    <TableCell className="font-medium">{fiche.numeroFicheNavette}</TableCell>
                                    <TableCell>{fiche.date}</TableCell>
                                    <TableCell>
                                        <div className="flex flex-wrap gap-1">
                                            {[...new Set(fiche.volumes.map(v => v.lotId))].map(lotId => (
                                                <Badge key={lotId} variant="secondary">{getLotNumero(lotId)}</Badge>
                                            ))}
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-right">{totalBO.toFixed(2)}</TableCell>
                                    <TableCell className="text-right">{totalBI.toFixed(2)}</TableCell>
                                    <TableCell className="text-right">{totalBC.toFixed(1)}</TableCell>
                                    <TableCell className="text-right">{totalPerches}</TableCell>
                                    <TableCell className="text-right">{totalPerchettes}</TableCell>
                                    <TableCell className="text-right font-medium">{totalGlobal.toFixed(2)}</TableCell>
                                    {canManageFiches && (
                                      <TableCell>
                                          <div className="flex gap-2">
                                              <Button variant="ghost" size="icon" onClick={() => handleOpenDialog(fiche)}><Pencil className="h-4 w-4" /></Button>
                                              <Button variant="ghost" size="icon" className="text-destructive" onClick={() => handleOpenDeleteDialog(fiche)}><Trash2 className="h-4 w-4" /></Button>
                                          </div>
                                      </TableCell>
                                    )}
                                </TableRow>
                            )
                        })
                    ) : (
                        <TableRow>
                            <TableCell colSpan={canManageFiches ? 10 : 9} className="text-center">
                                {selectedConvention ? "Aucune fiche navette pour cette convention." : "Veuillez sélectionner une convention."}
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
        </CardContent>
        </Card>

        {/* Add/Edit Dialog */}
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogContent className="max-w-4xl">
                 <DialogHeader>
                    <DialogTitle>{currentFiche ? "Modifier la" : "Nouvelle"} Fiche Navette</DialogTitle>
                    <DialogDescription>
                        Remplissez les détails pour la convention "{selectedConvention?.name}".
                    </DialogDescription>
                </DialogHeader>
                <FicheNavetteForm 
                    key={currentFiche?.id || 'new'}
                    conventionId={selectedConvention?.id}
                    lots={lots || []}
                    user={user}
                    fiche={currentFiche}
                    onClose={() => setDialogOpen(false)}
                />
            </DialogContent>
        </Dialog>
        
        {/* Delete Dialog */}
        <Dialog open={deleteDialog} onOpenChange={setDeleteDialog}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Supprimer la fiche navette ?</DialogTitle>
                    <DialogDescription>
                        Êtes-vous sûr de vouloir supprimer la fiche N°{currentFiche?.numeroFicheNavette} ? Cette action est irréversible.
                    </DialogDescription>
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


function FicheNavetteForm({ conventionId, lots, user, fiche, onClose }: { conventionId?: string, lots: Lot[], user: any, fiche: FicheNavette | null, onClose: () => void }) {
    const firestore = useFirestore();
    const { toast } = useToast();
    const [volumes, setVolumes] = React.useState<VolumeExploiteDetail[]>(fiche?.volumes || []);
    
    const [typeCamion, setTypeCamion] = React.useState(fiche?.typeCamion || "");
    const [destination, setDestination] = React.useState(fiche?.destinationCamion || "");
    const numeroFicheRef = React.useRef<HTMLInputElement>(null);

    const handleAddVolumeRow = () => {
        setVolumes([...volumes, { lotId: '', volumeBoisOeuvreM3: 0, volumeBoisIndustrieM3: 0, volumeBoisChauffageStere: 0, nombrePerches: 0, nombrePerchettes: 0 }]);
    }

    const handleRemoveVolumeRow = (index: number) => {
        setVolumes(volumes.filter((_, i) => i !== index));
    }

    const handleVolumeChange = (index: number, field: keyof VolumeExploiteDetail, value: string | number) => {
        const newVolumes = [...volumes];
        if (field === 'lotId') {
            newVolumes[index][field] = value as string;
        } else {
            (newVolumes[index] as any)[field] = Number(value);
        }
        setVolumes(newVolumes);
    }
    
    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!firestore || !conventionId || !user) return;

        const formData = new FormData(event.currentTarget);
        const numeroBase = formData.get("numeroFicheNavette") as string;
        const currentYear = new Date().getFullYear();
        const formattedNumero = `${numeroBase}/${currentYear}`;

        // --- Uniqueness Check ---
        if (!fiche || fiche.numeroFicheNavette !== formattedNumero) {
            const indexQuery = query(collection(firestore, 'ficheNavetteIndex'), where("numero", "==", formattedNumero));
            const querySnapshot = await getDocs(indexQuery);
            if (!querySnapshot.empty) {
                toast({
                    title: "Erreur : Numéro de Fiche Navette Dupliqué",
                    description: `Le numéro de fiche "${formattedNumero}" existe déjà. Veuillez en choisir un autre.`,
                    variant: "destructive"
                });
                return;
            }
        }
        // --- End Uniqueness Check ---

        const newFicheData = {
            numeroFicheNavette: formattedNumero,
            date: formData.get("date") as string,
            numeroPermisColportage: formData.get("numeroPermisColportage") as string,
            nombreOuvriers: parseInt(formData.get("nombreOuvriers") as string, 10),
            destinationCamion: destination,
            typeCamion: typeCamion,
            matriculeCamion: formData.get("matriculeCamion") as string,
            recordedBy: user.email,
            volumes: volumes,
        };

        if (volumes.length === 0 || volumes.some(v => !v.lotId)) {
            toast({ title: "Erreur", description: "Veuillez ajouter au moins un volume et sélectionner un lot pour chaque ligne.", variant: "destructive"});
            return;
        }
        
        const batch = writeBatch(firestore);

        if (fiche) { // Update
            const ficheRef = doc(firestore, 'conventions', conventionId, 'realisations', fiche.id);
            batch.update(ficheRef, newFicheData);
            
            // If the numero has changed, we need to update the index
            if(fiche.numeroFicheNavette !== formattedNumero) {
                // Delete old index entry
                const oldIndexQuery = query(collection(firestore, 'ficheNavetteIndex'), where("numero", "==", fiche.numeroFicheNavette));
                const oldIndexSnap = await getDocs(oldIndexQuery);
                oldIndexSnap.forEach(doc => batch.delete(doc.ref));
                
                // Add new index entry
                const newIndexRef = doc(collection(firestore, 'ficheNavetteIndex'));
                batch.set(newIndexRef, { numero: formattedNumero, conventionId });
            }
             toast({ title: "Fiche Navette mise à jour" });

        } else { // Add
            const newFicheRef = doc(collection(firestore, 'conventions', conventionId, 'realisations'));
            batch.set(newFicheRef, newFicheData);
            
            // Add to index
            const newIndexRef = doc(collection(firestore, 'ficheNavetteIndex'));
            batch.set(newIndexRef, { numero: formattedNumero, conventionId });
            
            toast({ title: "Fiche Navette ajoutée" });
        }
        
        await batch.commit();
        onClose();
    }
    
    // Get the base number if we are editing
    const baseNumero = fiche?.numeroFicheNavette.split('/')[0] || '';

    const typesCamion = [
      { value: "Renault", label: "Renault" },
      { value: "Hyundai", label: "Hyundai" },
      { value: "Isuzu", label: "Isuzu" },
      { value: "GMC", label: "GMC" },
      { value: "Sonacome", label: "Sonacome" },
    ];
    
    const destinations = [
      { value: "Blida", label: "Blida" },
      { value: "Sig", label: "Sig" },
      { value: "Ras El Ain Amirouche", label: "Ras El Ain Amirouche" },
      { value: "Amarnas", label: "Amarnas" },
    ];

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="space-y-2 relative">
                    <Label htmlFor="numeroFicheNavette">N° Fiche Navette</Label>
                    <div className="flex items-center">
                        <Input 
                            id="numeroFicheNavette" 
                            name="numeroFicheNavette" 
                            defaultValue={baseNumero} 
                            ref={numeroFicheRef}
                            required 
                            className="pr-12"
                        />
                        <span className="absolute right-3 text-sm text-muted-foreground">/{new Date().getFullYear()}</span>
                    </div>
                </div>
                <div className="space-y-2"><Label htmlFor="date">Date</Label><Input id="date" name="date" type="date" defaultValue={fiche?.date} required /></div>
                <div className="space-y-2"><Label htmlFor="numeroPermisColportage">N° Permis Colportage</Label><Input id="numeroPermisColportage" name="numeroPermisColportage" defaultValue={fiche?.numeroPermisColportage} required /></div>
                <div className="space-y-2"><Label htmlFor="nombreOuvriers">Nombre d'ouvriers</Label><Input id="nombreOuvriers" name="nombreOuvriers" type="number" defaultValue={fiche?.nombreOuvriers} required /></div>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="destinationCamion">Destination</Label>
                    <Combobox
                        options={destinations}
                        value={destination}
                        onValueChange={setDestination}
                        placeholder="Sélectionnez/tapez une destination..."
                        searchPlaceholder="Rechercher une destination..."
                        noResultsText="Aucune destination trouvée."
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="typeCamion">Type Camion</Label>
                    <Combobox
                        options={typesCamion}
                        value={typeCamion}
                        onValueChange={setTypeCamion}
                        placeholder="Sélectionnez/tapez un type..."
                        searchPlaceholder="Rechercher un type..."
                        noResultsText="Aucun type de camion trouvé."
                    />
                </div>
                <div className="space-y-2"><Label htmlFor="matriculeCamion">Matricule Camion</Label><Input id="matriculeCamion" name="matriculeCamion" defaultValue={fiche?.matriculeCamion} required /></div>
            </div>
            
            <div className="border-t pt-4">
                <h3 className="text-lg font-medium mb-2">Volumes Exploités</h3>
                <ScrollArea className="max-h-60 w-full">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-[200px]">Lot</TableHead>
                                <TableHead className="text-right">BO (m³)</TableHead>
                                <TableHead className="text-right">BI (m³)</TableHead>
                                <TableHead className="text-right">BC (st)</TableHead>
                                <TableHead className="text-right">Perches</TableHead>
                                <TableHead className="text-right">Perchettes</TableHead>
                                <TableHead className="w-10"></TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {volumes.map((vol, index) => (
                                <TableRow key={index}>
                                    <TableCell>
                                        <Select value={vol.lotId} onValueChange={(val) => handleVolumeChange(index, 'lotId', val)} required>
                                            <SelectTrigger><SelectValue placeholder="Choisir lot..." /></SelectTrigger>
                                            <SelectContent>
                                                {lots.map(l => <SelectItem key={l.id} value={l.id}>{l.numero} - {l.foret}</SelectItem>)}
                                            </SelectContent>
                                        </Select>
                                    </TableCell>
                                    <TableCell><Input type="number" step="0.01" value={vol.volumeBoisOeuvreM3} onChange={e => handleVolumeChange(index, 'volumeBoisOeuvreM3', e.target.value)} className="text-right" /></TableCell>
                                    <TableCell><Input type="number" step="0.01" value={vol.volumeBoisIndustrieM3} onChange={e => handleVolumeChange(index, 'volumeBoisIndustrieM3', e.target.value)} className="text-right" /></TableCell>
                                    <TableCell><Input type="number" step="0.1" value={vol.volumeBoisChauffageStere} onChange={e => handleVolumeChange(index, 'volumeBoisChauffageStere', e.target.value)} className="text-right" /></TableCell>
                                    <TableCell><Input type="number" value={vol.nombrePerches} onChange={e => handleVolumeChange(index, 'nombrePerches', e.target.value)} className="text-right" /></TableCell>
                                    <TableCell><Input type="number" value={vol.nombrePerchettes} onChange={e => handleVolumeChange(index, 'nombrePerchettes', e.target.value)} className="text-right" /></TableCell>
                                    <TableCell>
                                        <Button type="button" variant="ghost" size="icon" onClick={() => handleRemoveVolumeRow(index)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </ScrollArea>
                <Button type="button" variant="outline" onClick={handleAddVolumeRow} className="mt-2">
                    <PlusCircle className="mr-2 h-4 w-4" /> Ajouter une ligne de volume
                </Button>
            </div>

            <DialogFooter>
                <Button type="button" variant="outline" onClick={onClose}>Annuler</Button>
                <Button type="submit">Enregistrer</Button>
            </DialogFooter>
        </form>
    );
}

