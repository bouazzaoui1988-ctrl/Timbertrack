
"use client"

import * as React from "react"
import { PlusCircle, ChevronsUpDown, Pencil, Trash2, ChevronDown, ChevronRight, Printer, CalendarDays } from "lucide-react"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableFooter
} from "@/components/ui/table"
import type { Convention, Exploitant, Lot, Paiement, Permis, PermisLotDetail, Circonscription, Avenant } from "@/lib/types"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { useCollection, useFirestore, useMemoFirebase, useUser } from "@/firebase"
import { collection, doc, addDoc, updateDoc, deleteDoc, query, getDocs, writeBatch, where } from "firebase/firestore"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { LoaderCircle } from "lucide-react"
import { useRouter } from "next/navigation"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"


export default function ContractsPage() {
  const firestore = useFirestore()
  const { profile, isUserLoading } = useUser()
  const router = useRouter()

  const [selectedConvention, setSelectedConvention] = React.useState<Convention | null>(null)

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


  const { data: conventions, isLoading: isLoadingConventions } = useCollection<Convention>(conventionsQuery);


  const exploitantsQuery = useMemoFirebase(() =>
    firestore ? collection(firestore, 'exploitants') : null,
    [firestore]
  )
  const { data: exploitants } = useCollection<Exploitant>(exploitantsQuery)

  const circonscriptionsQuery = useMemoFirebase(() => 
    firestore ? collection(firestore, 'circonscriptions') : null,
    [firestore]
  );
  const { data: circonscriptions, isLoading: isLoadingCirconscriptions } = useCollection<Circonscription>(circonscriptionsQuery);
  
  React.useEffect(() => {
    if (selectedConvention && conventions && !conventions.find(c => c.id === selectedConvention.id)) {
        setSelectedConvention(null);
    }
  }, [conventions, selectedConvention]);


  const lotsQuery = useMemoFirebase(() => 
    firestore && selectedConvention ? query(collection(firestore, 'conventions', selectedConvention.id, 'lots')) : null
  , [firestore, selectedConvention])
  const { data: lots } = useCollection<Lot>(lotsQuery)

  const paiementsQuery = useMemoFirebase(() =>
    firestore && selectedConvention ? query(collection(firestore, 'conventions', selectedConvention.id, 'paiements')) : null
  , [firestore, selectedConvention])
  const { data: paiements } = useCollection<Paiement>(paiementsQuery)
  
  const permisQuery = useMemoFirebase(() =>
    firestore && selectedConvention ? query(collection(firestore, 'conventions', selectedConvention.id, 'permis')) : null
  , [firestore, selectedConvention])
  const { data: permis } = useCollection<Permis>(permisQuery)

  const avenantsQuery = useMemoFirebase(() =>
    firestore && selectedConvention ? query(collection(firestore, 'conventions', selectedConvention.id, 'avenants')) : null,
    [firestore, selectedConvention]
  );
  const { data: avenants } = useCollection<Avenant>(avenantsQuery);

  const { toast } = useToast()

  const [dialogs, setDialogs] = React.useState({
    addConvention: false,
    editConvention: false,
    deleteConvention: false,
    addLot: false,
    editLot: false,
    deleteLot: false,
    addPaiement: false,
    editPaiement: false,
    deletePaiement: false,
    addPermis: false,
    editPermis: false,
    deletePermis: false,
    addAvenant: false,
    editAvenant: false,
    deleteAvenant: false,
  })
  const [currentConvention, setCurrentConvention] = React.useState<Convention | null>(null)
  const [currentLot, setCurrentLot] = React.useState<Lot | null>(null)
  const [currentPaiement, setCurrentPaiement] = React.useState<Paiement | null>(null)
  const [currentPermis, setCurrentPermis] = React.useState<Permis | null>(null)
  const [currentAvenant, setCurrentAvenant] = React.useState<Avenant | null>(null);

  const isAdmin = profile?.role === 'admin';
  const isChefService = profile?.role === 'chefService';
  const isChefCirconscription = profile?.role === 'chefCirconscription';

  const canManageConventions = isAdmin || isChefService;
  const canManageLots = isAdmin || isChefService;
  const canManagePaiements = isAdmin || isChefCirconscription;
  const canManagePermis = isAdmin || isChefCirconscription;
  const canManageAvenants = isAdmin || isChefService;


  const getExploitantName = (exploitantId: string) => {
    return exploitants?.find((e) => e.id === exploitantId)?.name || "Inconnu"
  }
  
  const getCirconscriptionName = (circonscriptionId: string) => {
    return circonscriptions?.find(c => c.id === circonscriptionId)?.name || "Inconnue";
  }

  const handleAddOrUpdateConvention = async (data: any, exploitantName: string) => {
    if (!firestore) return;
    
    let exploitantId = '';
    const existingExploitant = exploitants?.find(e => e.name === exploitantName);
    if (existingExploitant) {
      exploitantId = existingExploitant.id;
    } else {
      const newExploitantRef = await addDoc(collection(firestore, 'exploitants'), { name: exploitantName });
      exploitantId = newExploitantRef.id;
    }

    const finalConventionData = {
      ...data,
      exploitantId: exploitantId,
    };

    if (currentConvention) { // Update
      const conventionRef = doc(firestore, 'conventions', currentConvention.id)
      await updateDoc(conventionRef, finalConventionData)
      toast({ title: "Convention mise à jour" })
      setDialogs({ ...dialogs, editConvention: false })
    } else { // Add
      await addDoc(collection(firestore, 'conventions'), finalConventionData)
      toast({ title: "Convention ajoutée" })
      setDialogs({ ...dialogs, addConvention: false })
    }
    setCurrentConvention(null)
  }
  
  const handleDeleteConvention = async () => {
    if (!currentConvention || !firestore) return

    try {
      const batch = writeBatch(firestore)
      
      const subcollections = ['lots', 'paiements', 'permis', 'avenants'];
      for (const sub of subcollections) {
          const subcollectionQuery = query(collection(firestore, 'conventions', currentConvention.id, sub));
          const subcollectionSnapshot = await getDocs(subcollectionQuery);
          subcollectionSnapshot.forEach((doc) => batch.delete(doc.ref));
      }

      const conventionRef = doc(firestore, 'conventions', currentConvention.id);
      batch.delete(conventionRef);
      
      await batch.commit();

      toast({ title: "Convention supprimée", description: "La convention et tous ses documents associés ont été supprimés." });
    } catch (error) {
      console.error("Erreur lors de la suppression de la convention : ", error);
      toast({ title: "Erreur", description: "La suppression a échoué.", variant: "destructive" });
    } finally {
      setDialogs({ ...dialogs, deleteConvention: false })
      setCurrentConvention(null)
      setSelectedConvention(null)
    }
  }

  const handleAddOrUpdateLot = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!selectedConvention || !firestore) return

    const formData = new FormData(event.currentTarget)
    const lotData = {
      numero: formData.get("numero") as string,
      commune: formData.get("commune") as string,
      foret: formData.get("foret") as string,
      lieuDit: formData.get("lieuDit") as string,
      espece: formData.get("espece") as string,
      volumeBoisOeuvreM3: parseFloat(formData.get("volumeBoisOeuvreM3") as string),
      volumeBoisIndustrieM3: parseFloat(formData.get("volumeBoisIndustrieM3") as string),
      volumeBoisChauffageStere: parseFloat(formData.get("volumeBoisChauffageStere") as string),
      nombrePerches: parseInt(formData.get("nombrePerches") as string, 10),
      nombrePerchettes: parseInt(formData.get("nombrePerchettes") as string, 10),
      etatBois: formData.get("etatBois") as string,
    };

    const lotsColRef = collection(firestore, 'conventions', selectedConvention.id, 'lots')

    if (currentLot) { // Update
      const lotRef = doc(lotsColRef, currentLot.id)
      await updateDoc(lotRef, lotData)
      toast({ title: "Lot mis à jour" })
      setDialogs({ ...dialogs, editLot: false })
    } else { // Add
      await addDoc(lotsColRef, lotData)
      toast({ title: "Lot ajouté" })
      setDialogs({ ...dialogs, addLot: false })
    }
    setCurrentLot(null)
  }

  const handleDeleteLot = async () => {
    if (!currentLot || !selectedConvention || !firestore) return
    await deleteDoc(doc(firestore, 'conventions', selectedConvention.id, 'lots', currentLot.id))
    toast({ title: "Lot supprimé" })
    setDialogs({ ...dialogs, deleteLot: false })
    setCurrentLot(null)
  }

  const handleAddOrUpdatePaiement = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!selectedConvention || !firestore) return

    const formData = new FormData(event.currentTarget)
    const paiementData = {
      numeroOrdre: formData.get("numeroOrdre") as string,
      datePaiement: formData.get("datePaiement") as string,
      montantPaiement: parseFloat(formData.get("montantPaiement") as string),
      codePaiement: formData.get("codePaiement") as string,
    };

    const paiementsColRef = collection(firestore, 'conventions', selectedConvention.id, 'paiements')

    if (currentPaiement) { // Update
      const paiementRef = doc(paiementsColRef, currentPaiement.id)
      await updateDoc(paiementRef, paiementData)
      toast({ title: "Paiement mis à jour" })
      setDialogs({ ...dialogs, editPaiement: false })
    } else { // Add
      await addDoc(paiementsColRef, paiementData)
      toast({ title: "Paiement ajouté" })
      setDialogs({ ...dialogs, addPaiement: false })
    }
    setCurrentPaiement(null)
  }

  const handleDeletePaiement = async () => {
    if (!currentPaiement || !selectedConvention || !firestore) return
    await deleteDoc(doc(firestore, 'conventions', selectedConvention.id, 'paiements', currentPaiement.id))
    toast({ title: "Paiement supprimé" })
    setDialogs({ ...dialogs, deletePaiement: false })
    setCurrentPaiement(null)
  }

    const handleAddOrUpdatePermis = async (detailsLots: PermisLotDetail[], commonData: Omit<Permis, 'id' | 'detailsLots'>) => {
        if (!selectedConvention || !firestore) return;

        const permisData: Omit<Permis, 'id'> = {
            ...commonData,
            detailsLots: detailsLots,
        };

        const permisColRef = collection(firestore, 'conventions', selectedConvention.id, 'permis');

        if (currentPermis) { // Update
            const permisRef = doc(permisColRef, currentPermis.id);
            await updateDoc(permisRef, permisData);
            toast({ title: "Permis mis à jour" });
            setDialogs({ ...dialogs, editPermis: false });
        } else { // Add
            await addDoc(permisColRef, permisData);
            toast({ title: "Permis ajouté" });
            setDialogs({ ...dialogs, addPermis: false });
        }
        setCurrentPermis(null);
    };

  const handleDeletePermis = async () => {
    if (!currentPermis || !selectedConvention || !firestore) return;
    await deleteDoc(doc(firestore, 'conventions', selectedConvention.id, 'permis', currentPermis.id));
    toast({ title: "Permis supprimé" });
    setDialogs({ ...dialogs, deletePermis: false });
    setCurrentPermis(null);
  };
  
  const handlePrintPermis = (permisToPrint: Permis) => {
      router.push(`/print/contracts/${selectedConvention?.id}/permis/${permisToPrint.id}`);
  }

  const handleAddOrUpdateAvenant = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedConvention || !firestore) return;

    const formData = new FormData(event.currentTarget);
    const avenantData = {
        numero: formData.get("numero") as string,
        date: formData.get("date") as string,
        delai: parseInt(formData.get("delai") as string, 10),
        observation: formData.get("observation") as string,
    };

    const avenantsColRef = collection(firestore, 'conventions', selectedConvention.id, 'avenants');

    if (currentAvenant) { // Update
        await updateDoc(doc(avenantsColRef, currentAvenant.id), avenantData);
        toast({ title: "Avenant mis à jour" });
        setDialogs({ ...dialogs, editAvenant: false });
    } else { // Add
        await addDoc(avenantsColRef, avenantData);
        toast({ title: "Avenant ajouté" });
        setDialogs({ ...dialogs, addAvenant: false });
    }
    setCurrentAvenant(null);
  };

  const handleDeleteAvenant = async () => {
    if (!currentAvenant || !selectedConvention || !firestore) return;
    await deleteDoc(doc(firestore, 'conventions', selectedConvention.id, 'avenants', currentAvenant.id));
    toast({ title: "Avenant supprimé" });
    setDialogs({ ...dialogs, deleteAvenant: false });
    setCurrentAvenant(null);
  };


  const openDialog = (dialog: keyof typeof dialogs, data?: any) => {
    if (dialog.includes('Convention')) setCurrentConvention(data)
    if (dialog.includes('Lot')) setCurrentLot(data)
    if (dialog.includes('Paiement')) setCurrentPaiement(data)
    if (dialog.includes('Permis')) setCurrentPermis(data)
    if (dialog.includes('Avenant')) setCurrentAvenant(data);
    setDialogs(prev => ({ ...prev, [dialog]: true }))
  }

  const closeDialog = (dialog: keyof typeof dialogs) => {
    setDialogs(prev => ({ ...prev, [dialog]: false }))
    setCurrentConvention(null)
    setCurrentLot(null)
    setCurrentPaiement(null)
    setCurrentPermis(null)
    setCurrentAvenant(null);
  }

  const communesForSelectedConvention = React.useMemo(() => {
    if (!selectedConvention || !circonscriptions) return [];
    const circonscription = circonscriptions.find(c => c.id === selectedConvention.circonscriptionId);
    return circonscription ? circonscription.communes : [];
  }, [selectedConvention, circonscriptions]);
  
  const especes = ["Pin d'Alep", "Eucalyptus", "Chêne vert"];
  
  const totalisablePermis = permis?.filter(p => !p.isAvenant && p.type === 'Exploiter') || [];
  const totalPermisLots = totalisablePermis.reduce((acc, p) => acc.concat(p.detailsLots || []), [] as PermisLotDetail[]);
  const totalPermisBO = totalPermisLots.reduce((sum, d) => sum + d.volumeBoisOeuvreM3, 0);
  const totalPermisBI = totalPermisLots.reduce((sum, d) => sum + d.volumeBoisIndustrieM3, 0);
  const totalPermisBC = totalPermisLots.reduce((sum, d) => sum + d.volumeBoisChauffageStere, 0);
  const totalPermisPerches = totalPermisLots.reduce((sum, d) => sum + d.nombrePerches, 0);
  const totalPermisPerchettes = totalPermisLots.reduce((sum, d) => sum + d.nombrePerchettes, 0);
  const uniqueLotsInPermis = new Set(totalPermisLots?.map(d => d.lotId));

  if (isUserLoading || isLoadingConventions || isLoadingCirconscriptions) {
    return (
        <div className="flex h-full w-full items-center justify-center p-8">
            <LoaderCircle className="h-10 w-10 animate-spin text-primary" />
        </div>
    );
  }

  const cardTitle = profile?.role === 'chefCirconscription' && profile.circonscriptionName 
    ? `Conventions de Vente de Bois de ${profile.circonscriptionName}`
    : "Conventions de Vente de Bois";

  return (
    <div className="flex flex-col gap-8">
      <Card>
        <CardHeader className="flex flex-row items-center">
          <div className="grid gap-2">
            <CardTitle>{cardTitle}</CardTitle>
            <CardDescription>
              Gérer les conventions de vente et les lots associés.
            </CardDescription>
          </div>
          {canManageConventions && (
            <Button size="sm" className="ml-auto gap-1" onClick={() => openDialog('addConvention')}>
              <PlusCircle className="h-3.5 w-3.5" />
              <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                Ajouter une convention
              </span>
            </Button>
          )}
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nom</TableHead>
                <TableHead>Exploitant</TableHead>
                <TableHead>Circonscription</TableHead>
                <TableHead>Date Lancement</TableHead>
                <TableHead>Délai Initial (jours)</TableHead>
                <TableHead className="text-right">Montant</TableHead>
                <TableHead className="w-[40px]"></TableHead>
                {canManageConventions && <TableHead className="w-auto text-right">Actions</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {conventions?.map((convention) => (
                <TableRow 
                  key={convention.id}
                  onClick={() => setSelectedConvention(convention)}
                  className={cn("cursor-pointer", selectedConvention?.id === convention.id && "bg-muted/50")}
                >
                  <TableCell>{convention.name}</TableCell>
                  <TableCell>
                    {getExploitantName(convention.exploitantId)}
                  </TableCell>
                  <TableCell>
                    {getCirconscriptionName(convention.circonscriptionId)}
                  </TableCell>
                  <TableCell>{convention.dateLancement}</TableCell>
                   <TableCell>{convention.delaiInitial}</TableCell>
                  <TableCell className="text-right">
                    {(convention.montant || 0).toLocaleString('fr-DZ', { style: 'currency', currency: 'DZD' })}
                  </TableCell>
                  <TableCell>
                    <ChevronsUpDown className="h-4 w-4 text-muted-foreground" />
                  </TableCell>
                  {canManageConventions && (
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="outline" size="sm" onClick={(e) => { e.stopPropagation(); openDialog('editConvention', convention); }}>
                            <Pencil className="h-4 w-4 mr-2" /> Modifier
                        </Button>
                        <Button variant="destructive" size="sm" onClick={(e) => { e.stopPropagation(); openDialog('deleteConvention', convention); }}>
                            <Trash2 className="h-4 w-4 mr-2" /> Supprimer
                        </Button>
                      </div>
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {selectedConvention && (
        <Tabs defaultValue="lots" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="lots">Lots</TabsTrigger>
            <TabsTrigger value="paiement">Volet Paiement</TabsTrigger>
            <TabsTrigger value="permis">Volet Permis d'exploitation</TabsTrigger>
            <TabsTrigger value="delai">Délai</TabsTrigger>
          </TabsList>
          <TabsContent value="lots">
            <Card>
                <CardHeader className="flex flex-row items-center">
                    <div className="grid gap-2">
                        <CardTitle>Lots pour la convention : {selectedConvention.name}</CardTitle>
                        <CardDescription>Détails des lots pour la convention sélectionnée.</CardDescription>
                    </div>
                    {canManageLots && (
                      <Button size="sm" className="ml-auto gap-1" onClick={() => openDialog('addLot')}>
                          <PlusCircle className="h-3.5 w-3.5" />
                          <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                              Ajouter un lot
                          </span>
                      </Button>
                    )}
                </CardHeader>
                <CardContent className="overflow-x-auto">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>N° Lot</TableHead>
                                <TableHead>Commune</TableHead>
                                <TableHead>Forêt</TableHead>
                                <TableHead>Lieu-dit</TableHead>
                                <TableHead>Espèce</TableHead>
                                <TableHead>État</TableHead>
                                <TableHead className="text-right">Vol. BO (m³)</TableHead>
                                <TableHead className="text-right">Vol. BI (m³)</TableHead>
                                <TableHead className="text-right">Vol. BC (st)</TableHead>
                                <TableHead className="text-right">Perches</TableHead>
                                <TableHead className="text-right">Perchettes</TableHead>
                                {canManageLots && <TableHead className="w-auto text-right">Actions</TableHead>}
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {lots && lots.length > 0 ? (
                                lots.map((lot) => (
                                    <TableRow key={lot.id}>
                                        <TableCell className="font-medium">{lot.numero}</TableCell>
                                        <TableCell>{lot.commune}</TableCell>
                                        <TableCell>{lot.foret}</TableCell>
                                        <TableCell>{lot.lieuDit}</TableCell>
                                        <TableCell>{lot.espece}</TableCell>
                                        <TableCell>
                                           <Input readOnly value={lot.etatBois} className="border-none bg-transparent"/>
                                        </TableCell>
                                        <TableCell className="text-right">{(lot.volumeBoisOeuvreM3 || 0).toFixed(2)}</TableCell>
                                        <TableCell className="text-right">{(lot.volumeBoisIndustrieM3 || 0).toFixed(2)}</TableCell>
                                        <TableCell className="text-right">{(lot.volumeBoisChauffageStere || 0).toFixed(1)}</TableCell>
                                        <TableCell className="text-right">{lot.nombrePerches}</TableCell>
                                        <TableCell className="text-right">{lot.nombrePerchettes}</TableCell>
                                        {canManageLots && (
                                          <TableCell className="text-right">
                                              <div className="flex justify-end gap-2">
                                                  <Button variant="ghost" size="icon" onClick={() => openDialog('editLot', lot)}>
                                                      <Pencil className="h-4 w-4" />
                                                  </Button>
                                                  <Button variant="ghost" size="icon" className="text-destructive" onClick={() => openDialog('deleteLot', lot)}>
                                                      <Trash2 className="h-4 w-4" />
                                                  </Button>
                                              </div>
                                          </TableCell>
                                        )}
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={12} className="text-center">Aucun lot trouvé pour cette convention.</TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="paiement">
            <Card>
              <CardHeader  className="flex flex-row items-center">
                <div className="grid gap-2">
                  <CardTitle>Volet Paiement</CardTitle>
                  <CardDescription>
                    Détails des paiements pour la convention: {selectedConvention.name}.
                  </CardDescription>
                </div>
                 {canManagePaiements && (
                  <Button size="sm" className="ml-auto gap-1" onClick={() => openDialog('addPaiement')}>
                      <PlusCircle className="h-3.5 w-3.5" />
                      <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                          Ajouter un paiement
                      </span>
                  </Button>
                 )}
              </CardHeader>
              <CardContent>
                 <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>N° Ordre</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead>Code</TableHead>
                            <TableHead className="text-right">Montant</TableHead>
                            {canManagePaiements && <TableHead className="w-auto text-right">Actions</TableHead>}
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {paiements && paiements.length > 0 ? (
                            paiements.map((p) => (
                                <TableRow key={p.id}>
                                    <TableCell>{p.numeroOrdre}</TableCell>
                                    <TableCell>{p.datePaiement}</TableCell>
                                    <TableCell>{p.codePaiement}</TableCell>
                                    <TableCell className="text-right">{p.montantPaiement.toLocaleString('fr-DZ', { style: 'currency', currency: 'DZD' })}</TableCell>
                                    {canManagePaiements && (
                                      <TableCell className="text-right">
                                          <div className="flex justify-end gap-2">
                                              <Button variant="ghost" size="icon" onClick={() => openDialog('editPaiement', p)}>
                                                  <Pencil className="h-4 w-4" />
                                              </Button>
                                              <Button variant="ghost" size="icon" className="text-destructive" onClick={() => openDialog('deletePaiement', p)}>
                                                  <Trash2 className="h-4 w-4" />
                                              </Button>
                                          </div>
                                      </TableCell>
                                    )}
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={5} className="text-center">Aucun paiement trouvé pour cette convention.</TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                 </Table>
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="permis">
             <Card>
              <CardHeader className="flex flex-row items-center">
                  <div className="grid gap-2">
                      <CardTitle>Volet Permis d'exploitation</CardTitle>
                      <CardDescription>
                          Gérer les permis d'exploitation pour la convention: {selectedConvention.name}.
                      </CardDescription>
                  </div>
                  {canManagePermis && (
                    <Button size="sm" className="ml-auto gap-1" onClick={() => openDialog('addPermis')}>
                        <PlusCircle className="h-3.5 w-3.5" />
                        <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                            Ajouter un permis
                        </span>
                    </Button>
                  )}
              </CardHeader>
              <CardContent className="overflow-x-auto">
                  <Table>
                      <TableHeader>
                          <TableRow>
                              <TableHead className="w-[40px]"></TableHead>
                              <TableHead>N° Permis</TableHead>
                              <TableHead>Type</TableHead>
                              <TableHead>Date</TableHead>
                              <TableHead>Lots Réf.</TableHead>
                              <TableHead className="text-right">Total BO (m³)</TableHead>
                              <TableHead className="text-right">Total BI (m³)</TableHead>
                              <TableHead className="text-right">Total BC (st)</TableHead>
                              <TableHead className="text-right">Total Perches</TableHead>
                              <TableHead className="text-right">Total Perchettes</TableHead>
                              <TableHead className="w-auto text-right">Actions</TableHead>
                          </TableRow>
                      </TableHeader>
                      <TableBody>
                          {permis && permis.length > 0 ? (
                              permis.map((p) => <PermisRow key={p.id} permis={p} lots={lots || []} openDialog={openDialog} canManagePermis={canManagePermis} onPrint={handlePrintPermis} />)
                          ) : (
                              <TableRow>
                                  <TableCell colSpan={11} className="text-center">Aucun permis trouvé pour cette convention.</TableCell>
                              </TableRow>
                          )}
                      </TableBody>
                      <TableFooter>
                          <TableRow>
                              <TableCell colSpan={5} className="font-bold text-right">Totaux Autorisés (Exploiter)</TableCell>
                              <TableCell className="text-right font-bold">{totalPermisBO.toFixed(2)}</TableCell>
                              <TableCell className="text-right font-bold">{totalPermisBI.toFixed(2)}</TableCell>
                              <TableCell className="text-right font-bold">{totalPermisBC.toFixed(1)}</TableCell>
                              <TableCell className="text-right font-bold">{totalPermisPerches}</TableCell>
                              <TableCell className="text-right font-bold">{totalPermisPerchettes}</TableCell>
                              <TableCell className="text-right font-bold">
                                  {uniqueLotsInPermis.size} Lot(s)
                              </TableCell>
                          </TableRow>
                      </TableFooter>
                  </Table>
              </CardContent>
            </Card>
          </TabsContent>
           <TabsContent value="delai">
              <DelaiTab 
                convention={selectedConvention} 
                avenants={avenants || []}
                canManage={canManageAvenants}
                onAdd={() => openDialog('addAvenant')}
                onEdit={(a) => openDialog('editAvenant', a)}
                onDelete={(a) => openDialog('deleteAvenant', a)}
              />
          </TabsContent>
        </Tabs>
      )}

      {/* Convention Add/Edit Dialog */}
      {(dialogs.addConvention || dialogs.editConvention) && circonscriptions && (
        <ConventionForm
          isOpen={dialogs.addConvention || dialogs.editConvention}
          onClose={() => closeDialog(dialogs.addConvention ? 'addConvention' : 'editConvention')}
          onSubmit={handleAddOrUpdateConvention}
          convention={currentConvention}
          getExploitantName={getExploitantName}
          circonscriptions={circonscriptions}
        />
      )}
      
      {/* Convention Delete Dialog */}
      <Dialog open={dialogs.deleteConvention} onOpenChange={(isOpen) => !isOpen && closeDialog('deleteConvention')}>
          <DialogContent>
              <DialogHeader>
                  <DialogTitle>Supprimer la convention ?</DialogTitle>
                  <DialogDescription>
                      Cette action est irréversible. Êtes-vous sûr de vouloir supprimer la convention "{currentConvention?.name}" ainsi que tous les documents associés ?
                  </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                  <Button variant="outline" onClick={() => closeDialog('deleteConvention')}>Annuler</Button>
                  <Button variant="destructive" onClick={handleDeleteConvention}>Supprimer</Button>
              </DialogFooter>
          </DialogContent>
      </Dialog>

      {/* Lot Add/Edit Dialog */}
      <Dialog open={dialogs.addLot || dialogs.editLot} onOpenChange={(isOpen) => !isOpen && closeDialog(dialogs.addLot ? 'addLot' : 'editLot')}>
        <DialogContent className="sm:max-w-[800px]">
          <DialogHeader>
            <DialogTitle>{currentLot ? "Modifier le" : "Nouveau"} Lot</DialogTitle>
            <DialogDescription>
              Ajouter les détails du lot pour la convention "{selectedConvention?.name}".
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddOrUpdateLot} className="grid gap-4 py-4">
             <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                      <Label htmlFor="numero">N° Lot</Label>
                      <Input id="numero" name="numero" defaultValue={currentLot?.numero} placeholder="A-201" required />
                  </div>
                  <div className="space-y-2">
                      <Label htmlFor="commune">Commune</Label>
                      <Select name="commune" defaultValue={currentLot?.commune} required>
                        <SelectTrigger id="commune">
                          <SelectValue placeholder="Sélectionnez une commune" />
                        </SelectTrigger>
                        <SelectContent>
                          {communesForSelectedConvention.map(commune => (
                            <SelectItem key={commune.name} value={commune.name}>{commune.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                  </div>
                  <div className="space-y-2">
                      <Label htmlFor="foret">Forêt</Label>
                      <Input id="foret" name="foret" defaultValue={currentLot?.foret} placeholder="Forêt Noire" required />
                  </div>
              </div>
               <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                      <Label htmlFor="lieuDit">Lieu-dit</Label>
                      <Input id="lieuDit" name="lieuDit" defaultValue={currentLot?.lieuDit} placeholder="Parcelle 22" required />
                  </div>
                  <div className="space-y-2">
                      <Label htmlFor="espece">Espèce</Label>
                      <Select name="espece" defaultValue={currentLot?.espece} required>
                        <SelectTrigger id="espece">
                          <SelectValue placeholder="Sélectionnez une espèce" />
                        </SelectTrigger>
                        <SelectContent>
                          {especes.map(espece => (
                            <SelectItem key={espece} value={espece}>{espece}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                  </div>
                 <div className="space-y-2">
                  <Label htmlFor="etatBois">État du bois</Label>
                  <Input id="etatBois" name="etatBois" defaultValue={currentLot?.etatBois} placeholder="Sur pied / Abattu" required />
                  </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                      <Label htmlFor="volumeBoisOeuvreM3">Vol. BO (m³)</Label>
                      <Input id="volumeBoisOeuvreM3" name="volumeBoisOeuvreM3" type="number" step="0.01" defaultValue={currentLot?.volumeBoisOeuvreM3 ?? 0} required />
                  </div>
                  <div className="space-y-2">
                      <Label htmlFor="volumeBoisIndustrieM3">Vol. BI (m³)</Label>
                      <Input id="volumeBoisIndustrieM3" name="volumeBoisIndustrieM3" type="number" step="0.01" defaultValue={currentLot?.volumeBoisIndustrieM3 ?? 0} required />
                  </div>
                  <div className="space-y-2">
                      <Label htmlFor="volumeBoisChauffageStere">Vol. BC (st)</Label>
                      <Input id="volumeBoisChauffageStere" name="volumeBoisChauffageStere" type="number" step="0.1" defaultValue={currentLot?.volumeBoisChauffageStere ?? 0} required />
                  </div>
              </div>
               <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                      <Label htmlFor="nombrePerches">Nombre de Perches</Label>
                      <Input id="nombrePerches" name="nombrePerches" type="number" defaultValue={currentLot?.nombrePerches ?? 0} required />
                  </div>
                  <div className="space-y-2">
                      <Label htmlFor="nombrePerchettes">Nombre de Perchettes</Label>
                      <Input id="nombrePerchettes" name="nombrePerchettes" type="number" defaultValue={currentLot?.nombrePerchettes ?? 0} required />
                  </div>
              </div>
              <Button type="submit" className="mt-4">Enregistrer le lot</Button>
          </form>
        </DialogContent>
      </Dialog>
      
      {/* Lot Delete Dialog */}
      <Dialog open={dialogs.deleteLot} onOpenChange={(isOpen) => !isOpen && closeDialog('deleteLot')}>
          <DialogContent>
              <DialogHeader>
                  <DialogTitle>Supprimer le lot ?</DialogTitle>
                  <DialogDescription>
                      Cette action est irréversible. Êtes-vous sûr de vouloir supprimer le lot n°{currentLot?.numero} ?
                  </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                  <Button variant="outline" onClick={() => closeDialog('deleteLot')}>Annuler</Button>
                  <Button variant="destructive" onClick={handleDeleteLot}>Supprimer</Button>
              </DialogFooter>
          </DialogContent>
      </Dialog>

      {/* Paiement Add/Edit Dialog */}
      <Dialog open={dialogs.addPaiement || dialogs.editPaiement} onOpenChange={(isOpen) => !isOpen && closeDialog(dialogs.addPaiement ? 'addPaiement' : 'editPaiement')}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>{currentPaiement ? "Modifier le" : "Nouveau"} Paiement</DialogTitle>
            <DialogDescription>
              Remplissez les informations pour le paiement de la convention "{selectedConvention?.name}".
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddOrUpdatePaiement} className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="numeroOrdre">N° Ordre</Label>
                <Select name="numeroOrdre" defaultValue={currentPaiement?.numeroOrdre} required>
                  <SelectTrigger id="numeroOrdre">
                    <SelectValue placeholder="Sélectionnez un numéro d'ordre" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1</SelectItem>
                    <SelectItem value="2">2</SelectItem>
                    <SelectItem value="3">3</SelectItem>
                    <SelectItem value="4">4</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="codePaiement">Code du paiement</Label>
                <Input id="codePaiement" name="codePaiement" defaultValue={currentPaiement?.codePaiement} placeholder="QRT-543" required />
              </div>
               <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                      <Label htmlFor="datePaiement">Date du paiement</Label>
                      <Input id="datePaiement" name="datePaiement" type="date" defaultValue={currentPaiement?.datePaiement} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="montantPaiement">Montant (DZD)</Label>
                    <Input id="montantPaiement" name="montantPaiement" type="number" step="0.01" defaultValue={currentPaiement?.montantPaiement} placeholder="25000" required />
                  </div>
               </div>
              <Button type="submit" className="mt-4">Enregistrer</Button>
          </form>
        </DialogContent>
      </Dialog>

       {/* Paiement Delete Dialog */}
      <Dialog open={dialogs.deletePaiement} onOpenChange={(isOpen) => !isOpen && closeDialog('deletePaiement')}>
          <DialogContent>
              <DialogHeader>
                  <DialogTitle>Supprimer le paiement ?</DialogTitle>
                  <DialogDescription>
                      Cette action est irréversible. Êtes-vous sûr de vouloir supprimer le paiement n°{currentPaiement?.numeroOrdre} ?
                  </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                  <Button variant="outline" onClick={() => closeDialog('deletePaiement')}>Annuler</Button>
                  <Button variant="destructive" onClick={handleDeletePaiement}>Supprimer</Button>
              </DialogFooter>
          </DialogContent>
      </Dialog>

      {/* Permis Add/Edit Dialog */}
      <Dialog open={dialogs.addPermis || dialogs.editPermis} onOpenChange={(isOpen) => !isOpen && closeDialog(dialogs.addPermis ? 'addPermis' : 'editPermis')}>
          <DialogContent className="max-w-5xl">
              <DialogHeader>
                  <DialogTitle>{currentPermis ? "Modifier le" : "Nouveau"} Permis d'Exploitation</DialogTitle>
                  <DialogDescription>
                      Remplissez les informations pour le permis de la convention "{selectedConvention?.name}".
                  </DialogDescription>
              </DialogHeader>
               <PermisForm 
                paiements={paiements || []} 
                lots={lots || []} 
                currentPermis={currentPermis}
                onSubmit={handleAddOrUpdatePermis}
                />
          </DialogContent>
      </Dialog>

       {/* Permis Delete Dialog */}
      <Dialog open={dialogs.deletePermis} onOpenChange={(isOpen) => !isOpen && closeDialog('deletePermis')}>
          <DialogContent>
              <DialogHeader>
                  <DialogTitle>Supprimer le permis ?</DialogTitle>
                  <DialogDescription>
                      Cette action est irréversible. Êtes-vous sûr de vouloir supprimer le permis n°{currentPermis?.numero} ?
                  </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                  <Button variant="outline" onClick={() => closeDialog('deletePermis')}>Annuler</Button>
                  <Button variant="destructive" onClick={handleDeletePermis}>Supprimer</Button>
              </DialogFooter>
          </DialogContent>
      </Dialog>

      {/* Avenant Add/Edit Dialog */}
      <Dialog open={dialogs.addAvenant || dialogs.editAvenant} onOpenChange={(isOpen) => !isOpen && closeDialog(dialogs.addAvenant ? 'addAvenant' : 'editAvenant')}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{currentAvenant ? "Modifier" : "Nouvel"} Avenant</DialogTitle>
            <DialogDescription>Ajouter une prolongation de délai pour la convention "{selectedConvention?.name}".</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddOrUpdateAvenant} className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="numero">Numéro de l'avenant</Label>
                    <Input id="numero" name="numero" defaultValue={currentAvenant?.numero} required />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="date">Date de l'avenant</Label>
                    <Input id="date" name="date" type="date" defaultValue={currentAvenant?.date} required />
                </div>
              </div>
              <div className="space-y-2">
                  <Label htmlFor="delai">Délai de prolongation (jours)</Label>
                  <Input id="delai" name="delai" type="number" defaultValue={currentAvenant?.delai} required />
              </div>
              <div className="space-y-2">
                  <Label htmlFor="observation">Observation</Label>
                  <Textarea id="observation" name="observation" defaultValue={currentAvenant?.observation} />
              </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => closeDialog(dialogs.addAvenant ? 'addAvenant' : 'editAvenant')}>Annuler</Button>
              <Button type="submit">Enregistrer</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Avenant Delete Dialog */}
      <Dialog open={dialogs.deleteAvenant} onOpenChange={(isOpen) => !isOpen && closeDialog('deleteAvenant')}>
          <DialogContent>
              <DialogHeader>
                  <DialogTitle>Supprimer l'avenant ?</DialogTitle>
                  <DialogDescription>
                      Cette action est irréversible. Êtes-vous sûr de vouloir supprimer l'avenant n°{currentAvenant?.numero} ?
                  </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                  <Button variant="outline" onClick={() => closeDialog('deleteAvenant')}>Annuler</Button>
                  <Button variant="destructive" onClick={handleDeleteAvenant}>Supprimer</Button>
              </DialogFooter>
          </DialogContent>
      </Dialog>

    </div>
  )
}

function ConventionForm({
  isOpen,
  onClose,
  onSubmit,
  convention,
  getExploitantName,
  circonscriptions,
}: {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: any, exploitantName: string) => Promise<void>;
  convention: Convention | null;
  getExploitantName: (id: string) => string;
  circonscriptions: Circonscription[];
}) {
  const [formData, setFormData] = React.useState({
      name: '',
      exploitantName: '',
      circonscriptionId: '',
      dateConvention: '',
      dateLancement: '',
      montant: '0.00',
      delaiInitial: 0,
  });
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  React.useEffect(() => {
    if (isOpen) {
      if (convention) {
        setFormData({
          name: convention.name || '',
          exploitantName: convention.exploitantId ? getExploitantName(convention.exploitantId) : '',
          circonscriptionId: convention.circonscriptionId || '',
          dateConvention: convention.dateConvention || '',
          dateLancement: convention.dateLancement || '',
          montant: (convention.montant || 0).toFixed(2),
          delaiInitial: convention.delaiInitial || 0,
        });
      } else {
        setFormData({
          name: '',
          exploitantName: '',
          circonscriptionId: '',
          dateConvention: '',
          dateLancement: '',
          montant: '0.00',
          delaiInitial: 0,
        });
      }
    }
  }, [isOpen, convention, getExploitantName]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSelectChange = (name: string, value: string) => {
      setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFormSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    const { exploitantName, montant, ...conventionData } = formData;
     try {
        await onSubmit({
            ...conventionData,
            montant: parseFloat(montant),
            delaiInitial: Number(conventionData.delaiInitial)
        }, exploitantName);
        onClose();
    } catch (e: any) {
        console.error("Submission error:", e);
    } finally {
        setIsSubmitting(false);
    }
  };


  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[600px]">
        <form onSubmit={handleFormSubmit} className="space-y-4">
          <DialogHeader>
            <DialogTitle>{convention ? "Modifier" : "Nouvelle"} Convention</DialogTitle>
            <DialogDescription>Remplissez les informations pour la convention.</DialogDescription>
          </DialogHeader>

          <div className="space-y-2">
            <Label htmlFor="circonscriptionId">Circonscription</Label>
            <Select
              name="circonscriptionId"
              value={formData.circonscriptionId}
              onValueChange={(value) => handleSelectChange('circonscriptionId', value)}
              required
            >
              <SelectTrigger>
                <SelectValue placeholder="Sélectionnez une circonscription" />
              </SelectTrigger>
              <SelectContent>
                {circonscriptions
                  ?.filter(c => c.name === 'Sidi Ali Benyoub' || c.name === 'Ras El Ma')
                  .map(c => (
                  <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nom de la convention</Label>
              <Input id="name" name="name" value={formData.name} onChange={handleChange} placeholder="Convention Annuelle 2024" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="exploitantName">Exploitant</Label>
              <Input id="exploitantName" name="exploitantName" value={formData.exploitantName} onChange={handleChange} placeholder="Nom de l'exploitant" required />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="dateConvention">Date de la convention</Label>
              <Input id="dateConvention" name="dateConvention" type="date" value={formData.dateConvention} onChange={handleChange} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="dateLancement">Date de lancement</Label>
              <Input id="dateLancement" name="dateLancement" type="date" value={formData.dateLancement} onChange={handleChange} required />
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="delaiInitial">Délai initial (jours)</Label>
              <Input id="delaiInitial" name="delaiInitial" type="number" value={formData.delaiInitial} onChange={handleChange} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="montant">Montant (DZD)</Label>
              <Input id="montant" name="montant" type="number" step="0.01" value={formData.montant} onChange={handleChange} required />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>Annuler</Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />}
              Enregistrer
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}


function PermisRow({ permis, lots, openDialog, canManagePermis, onPrint }: { permis: Permis, lots: Lot[], openDialog: (dialog: any, data?: any) => void, canManagePermis: boolean, onPrint: (permis: Permis) => void }) {
  const [isOpen, setIsOpen] = React.useState(false);

  const safeDetailsLots = permis.detailsLots || [];
  const totalBO = safeDetailsLots.reduce((sum, d) => sum + d.volumeBoisOeuvreM3, 0);
  const totalBI = safeDetailsLots.reduce((sum, d) => sum + d.volumeBoisIndustrieM3, 0);
  const totalBC = safeDetailsLots.reduce((sum, d) => sum + d.volumeBoisChauffageStere, 0);
  const totalPerches = safeDetailsLots.reduce((sum, d) => sum + d.nombrePerches, 0);
  const totalPerchettes = safeDetailsLots.reduce((sum, d) => sum + d.nombrePerchettes, 0);
  
  return (
    <>
      <Collapsible asChild key={permis.id} open={isOpen} onOpenChange={setIsOpen}>
          <>
            <TableRow className="bg-muted/20">
                <TableCell>
                    <CollapsibleTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                            {isOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                            <span className="sr-only">Toggle details</span>
                        </Button>
                    </CollapsibleTrigger>
                </TableCell>
                <TableCell>{permis.numero}</TableCell>
                <TableCell>
                  <div className="flex flex-col gap-1">
                    <Badge variant="outline">{permis.type}</Badge>
                    {permis.isAvenant && <Badge variant="destructive">Avenant</Badge>}
                  </div>
                </TableCell>
                <TableCell>{permis.date}</TableCell>
                <TableCell>
                    <div className="flex flex-wrap gap-1">
                        {safeDetailsLots?.map(detail => {
                            const lotRef = lots?.find(l => l.id === detail.lotId)
                            return lotRef ? (
                                <TooltipProvider key={detail.lotId}>
                                    <Tooltip>
                                        <TooltipTrigger>
                                            <Badge variant="secondary">{lotRef.numero}</Badge>
                                        </TooltipTrigger>
                                        <TooltipContent>
                                            <p>{lotRef.foret}, {lotRef.commune}</p>
                                        </TooltipContent>
                                    </Tooltip>
                                </TooltipProvider>
                            ) : null
                        })}
                    </div>
                </TableCell>
                <TableCell className="text-right">{totalBO.toFixed(2)}</TableCell>
                <TableCell className="text-right">{totalBI.toFixed(2)}</TableCell>
                <TableCell className="text-right">{totalBC.toFixed(1)}</TableCell>
                <TableCell className="text-right">{totalPerches}</TableCell>
                <TableCell className="text-right">{totalPerchettes}</TableCell>
                <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                        {canManagePermis && (
                          <>
                            <Button variant="ghost" size="icon" onClick={() => openDialog('editPermis', permis)}>
                                <Pencil className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" className="text-destructive" onClick={() => openDialog('deletePermis', permis)}>
                                <Trash2 className="h-4 w-4" />
                            </Button>
                          </>
                        )}
                        <Button variant="ghost" size="icon" onClick={() => onPrint(permis)}>
                            <Printer className="h-4 w-4" />
                        </Button>
                    </div>
                </TableCell>
            </TableRow>
            <CollapsibleContent asChild>
                <TableRow>
                    <TableCell colSpan={11} className="p-0">
                        <div className="p-4 bg-muted/50">
                            <h4 className="font-semibold mb-2">Détail du permis N°{permis.numero}</h4>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Lot</TableHead>
                                        <TableHead>Commune</TableHead>
                                        <TableHead>Forêt</TableHead>
                                        <TableHead>État du Bois</TableHead>
                                        <TableHead className="text-right">BO (m³)</TableHead>
                                        <TableHead className="text-right">BI (m³)</TableHead>
                                        <TableHead className="text-right">BC (st)</TableHead>
                                        <TableHead className="text-right">Perches</TableHead>
                                        <TableHead className="text-right">Perchettes</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {safeDetailsLots.map((detail, index) => {
                                        const lot = lots.find(l => l.id === detail.lotId);
                                        return (
                                            <TableRow key={index}>
                                                <TableCell>{lot?.numero || 'Inconnu'}</TableCell>
                                                <TableCell>{lot?.commune}</TableCell>
                                                <TableCell>{lot?.foret}</TableCell>
                                                <TableCell>{lot?.etatBois}</TableCell>
                                                <TableCell className="text-right">{detail.volumeBoisOeuvreM3.toFixed(2)}</TableCell>
                                                <TableCell className="text-right">{detail.volumeBoisIndustrieM3.toFixed(2)}</TableCell>
                                                <TableCell className="text-right">{detail.volumeBoisChauffageStere.toFixed(1)}</TableCell>
                                                <TableCell className="text-right">{detail.nombrePerches}</TableCell>
                                                <TableCell className="text-right">{detail.nombrePerchettes}</TableCell>
                                            </TableRow>
                                        );
                                    })}
                                </TableBody>
                            </Table>
                        </div>
                    </TableCell>
                </TableRow>
            </CollapsibleContent>
          </>
      </Collapsible>
    </>
  );
}

function DelaiTab({ convention, avenants, canManage, onAdd, onEdit, onDelete }: {
  convention: Convention;
  avenants: Avenant[];
  canManage: boolean;
  onAdd: () => void;
  onEdit: (avenant: Avenant) => void;
  onDelete: (avenant: Avenant) => void;
}) {
  const { dateLancement, delaiInitial } = convention;

  const totalDelaiProlongation = avenants.reduce((total, av) => total + av.delai, 0);
  const delaiTotal = delaiInitial + totalDelaiProlongation;
  
  const formatDate = (date: string | Date) => new Date(date).toLocaleDateString('fr-CA');

  const dateCloture = React.useMemo(() => {
    // Sort avenants by date to find the most recent one
    const sortedAvenants = [...avenants].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    const latestAvenant = sortedAvenants[0];

    if (latestAvenant) {
        // If there's an amendment, calculate from its date
        const startDate = new Date(latestAvenant.date);
        startDate.setDate(startDate.getDate() + latestAvenant.delai);
        return startDate;
    } else {
        // Otherwise, calculate from the initial launch date
        const startDate = new Date(dateLancement);
        startDate.setDate(startDate.getDate() + delaiInitial);
        return startDate;
    }
  }, [dateLancement, delaiInitial, avenants]);


  return (
      <Card>
          <CardHeader className="flex flex-row items-center">
              <div className="grid gap-2">
                  <CardTitle>Suivi du Délai d'Exploitation</CardTitle>
                  <CardDescription>Détails et prolongations pour la convention: {convention.name}</CardDescription>
              </div>
              {canManage && (
                <Button size="sm" className="ml-auto gap-1" onClick={onAdd}>
                    <PlusCircle className="h-3.5 w-3.5" />
                    Ajouter un avenant
                </Button>
              )}
          </CardHeader>
          <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                  <Card className="p-4">
                      <CardDescription className="mb-2">Délai Initial</CardDescription>
                      <CardTitle>{delaiInitial} jours</CardTitle>
                  </Card>
                   <Card className="p-4">
                      <CardDescription className="mb-2">Prolongation Totale</CardDescription>
                      <CardTitle>{totalDelaiProlongation} jours</CardTitle>
                  </Card>
                  <Card className="p-4 bg-primary/10">
                      <CardDescription className="mb-2">Nouveau Délai Total</CardDescription>
                      <CardTitle>{delaiTotal} jours</CardTitle>
                  </Card>
              </div>
                <div className="flex items-center justify-center gap-4 text-center p-4 rounded-lg bg-muted/50">
                    <div className="flex items-center gap-2">
                        <CalendarDays className="h-5 w-5 text-muted-foreground" />
                        <div>
                            <div className="text-sm text-muted-foreground">Date de Lancement</div>
                            <div className="font-semibold">{formatDate(dateLancement)}</div>
                        </div>
                    </div>
                     <div className="text-2xl font-light text-muted-foreground">→</div>
                     <div className="flex items-center gap-2">
                        <CalendarDays className="h-5 w-5 text-primary" />
                         <div>
                            <div className="text-sm text-muted-foreground">Nouvelle Date de Clôture</div>
                            <div className="font-semibold">{formatDate(dateCloture)}</div>
                        </div>
                    </div>
                </div>

              <div>
                <h4 className="font-medium mb-2">Historique des Avenants</h4>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Numéro</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead>Délai (jours)</TableHead>
                            <TableHead>Observation</TableHead>
                            {canManage && <TableHead className="text-right">Actions</TableHead>}
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {avenants.length > 0 ? (
                            avenants.map(av => (
                                <TableRow key={av.id}>
                                    <TableCell>{av.numero}</TableCell>
                                    <TableCell>{formatDate(av.date)}</TableCell>
                                    <TableCell>{av.delai}</TableCell>
                                    <TableCell>{av.observation}</TableCell>
                                    {canManage && (
                                      <TableCell className="text-right">
                                          <div className="flex justify-end gap-2">
                                              <Button variant="ghost" size="icon" onClick={() => onEdit(av)}><Pencil className="h-4 w-4" /></Button>
                                              <Button variant="ghost" size="icon" className="text-destructive" onClick={() => onDelete(av)}><Trash2 className="h-4 w-4" /></Button>
                                          </div>
                                      </TableCell>
                                    )}
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={canManage ? 5 : 4} className="text-center">Aucun avenant pour cette convention.</TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
              </div>
          </CardContent>
      </Card>
  )
}


function PermisForm({
  paiements,
  lots,
  currentPermis,
  onSubmit
}: {
  paiements: Paiement[],
  lots: Lot[],
  currentPermis: Permis | null,
  onSubmit: (detailsLots: PermisLotDetail[], commonData: Omit<Permis, 'id' | 'detailsLots'>) => void
}) {
  const [commonData, setCommonData] = React.useState({
    numero: currentPermis?.numero || '',
    type: currentPermis?.type || 'Exploiter',
    date: currentPermis?.date || '',
    paiementId: currentPermis?.paiementId || '',
    isAvenant: currentPermis?.isAvenant || false,
  })

  const [detailsLots, setDetailsLots] = React.useState<PermisLotDetail[]>(currentPermis?.detailsLots || []);
  const selectedPaiement = paiements?.find(p => p.id === commonData.paiementId);

  const handleCommonDataChange = (e: React.ChangeEvent<HTMLInputElement> | string | boolean, name: keyof typeof commonData) => {
    if (typeof e === 'string' || typeof e === 'boolean') {
        setCommonData(prev => ({ ...prev, [name]: e }));
    } else {
        const target = e.target as HTMLInputElement;
        const value = target.type === 'checkbox' ? target.checked : target.value;
        setCommonData(prev => ({ ...prev, [name]: value }));
    }
  }

  const addLotDetailRow = () => {
    setDetailsLots(prev => [...prev, { lotId: '', volumeBoisOeuvreM3: 0, volumeBoisIndustrieM3: 0, volumeBoisChauffageStere: 0, nombrePerches: 0, nombrePerchettes: 0 }]);
  }

  const removeLotDetailRow = (index: number) => {
    setDetailsLots(prev => prev.filter((_, i) => i !== index));
  }

  const handleDetailChange = (index: number, field: keyof PermisLotDetail, value: string | number) => {
    const newDetails = [...detailsLots];
    const detail = newDetails[index];
    if (field === 'lotId') {
      detail.lotId = value as string;
    } else {
      (detail[field] as number) = Number(value);
    }
    setDetailsLots(newDetails);
  }

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onSubmit(detailsLots, commonData as Omit<Permis, 'id' | 'detailsLots'>);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
                <Label htmlFor="numero">N° Permis</Label>
                <Input id="numero" value={commonData.numero} onChange={(e) => handleCommonDataChange(e, 'numero')} required />
            </div>
            <div className="space-y-2">
                <Label htmlFor="type">Type de Permis</Label>
                <Select name="type" value={commonData.type} onValueChange={(val) => handleCommonDataChange(val, 'type')} required>
                    <SelectTrigger id="type"><SelectValue /></SelectTrigger>
                    <SelectContent>
                        <SelectItem value="Exploiter">Exploiter</SelectItem>
                        <SelectItem value="Enlever">Enlever</SelectItem>
                    </SelectContent>
                </Select>
            </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
                <Label htmlFor="date">Date du permis</Label>
                <Input id="date" type="date" value={commonData.date} onChange={(e) => handleCommonDataChange(e, 'date')} required />
            </div>
            <div className="space-y-2">
                <Label htmlFor="paiementId">N° mandat de paiement</Label>
                <Select name="paiementId" value={commonData.paiementId} onValueChange={(val) => handleCommonDataChange(val, 'paiementId')} required>
                    <SelectTrigger id="paiementId"><SelectValue placeholder="Sélectionnez un N° d'ordre" /></SelectTrigger>
                    <SelectContent>
                    {paiements?.map(p => (
                        <SelectItem key={p.id} value={p.id}>{p.numeroOrdre} - {p.codePaiement}</SelectItem>
                    ))}
                    </SelectContent>
                </Select>
            </div>
        </div>
         <div className="space-y-2">
            <Label>Montant du paiement</Label>
            <Input readOnly value={selectedPaiement ? `${selectedPaiement.montantPaiement.toLocaleString('fr-DZ', { style: 'currency', currency: 'DZD' })}` : "Sélectionnez un mandat"} />
        </div>
        <div className="flex items-center space-x-2 pt-2">
          <Checkbox 
            id="isAvenant"
            name="isAvenant"
            checked={commonData.isAvenant}
            onCheckedChange={(checked) => handleCommonDataChange(checked, 'isAvenant')}
          />
          <label
            htmlFor="isAvenant"
            className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
          >
            Marquer comme permis d'avenant (ne sera pas compté dans le volume autorisé total)
          </label>
        </div>


        <div className="border-t my-4"></div>

        <h3 className="text-lg font-medium">Détails des Lots Autorisés</h3>
        <ScrollArea className="max-h-60 w-full">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead className="w-[200px]">Lot Réf.</TableHead>
                        <TableHead>Détails du Lot</TableHead>
                        <TableHead className="text-right">BO (m³)</TableHead>
                        <TableHead className="text-right">BI (m³)</TableHead>
                        <TableHead className="text-right">BC (st)</TableHead>
                        <TableHead className="text-right">Perches</TableHead>
                        <TableHead className="text-right">Perchettes</TableHead>
                        <TableHead className="w-10"></TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {detailsLots.map((detail, index) => {
                        const selectedLot = lots.find(l => l.id === detail.lotId);
                        return (
                            <TableRow key={index}>
                                <TableCell>
                                    <Select value={detail.lotId} onValueChange={(val) => handleDetailChange(index, 'lotId', val)}>
                                        <SelectTrigger><SelectValue placeholder="Choisir lot..." /></SelectTrigger>
                                        <SelectContent>
                                            {lots.map(l => (
                                                <SelectItem key={l.id} value={l.id}>{l.numero}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </TableCell>
                                <TableCell className="text-xs">
                                  {selectedLot && `${selectedLot.foret}, ${selectedLot.commune}, ${selectedLot.etatBois}`}
                                </TableCell>
                                <TableCell>
                                    <Input type="number" value={detail.volumeBoisOeuvreM3} onChange={e => handleDetailChange(index, 'volumeBoisOeuvreM3', e.target.value)} className="text-right" />
                                </TableCell>
                                <TableCell>
                                    <Input type="number" value={detail.volumeBoisIndustrieM3} onChange={e => handleDetailChange(index, 'volumeBoisIndustrieM3', e.target.value)} className="text-right" />
                                </TableCell>
                                <TableCell>
                                    <Input type="number" value={detail.volumeBoisChauffageStere} onChange={e => handleDetailChange(index, 'volumeBoisChauffageStere', e.target.value)} className="text-right" />
                                </TableCell>
                                <TableCell>
                                    <Input type="number" value={detail.nombrePerches} onChange={e => handleDetailChange(index, 'nombrePerches', e.target.value)} className="text-right" />
                                </TableCell>
                                <TableCell>
                                    <Input type="number" value={detail.nombrePerchettes} onChange={e => handleDetailChange(index, 'nombrePerchettes', e.target.value)} className="text-right" />
                                </TableCell>
                                <TableCell>
                                    <Button type="button" variant="ghost" size="icon" onClick={() => removeLotDetailRow(index)}>
                                        <Trash2 className="h-4 w-4 text-destructive" />
                                    </Button>
                                </TableCell>
                            </TableRow>
                        )
                    })}
                </TableBody>
            </Table>
        </ScrollArea>
        <Button type="button" variant="outline" onClick={addLotDetailRow} className="mt-2">
            <PlusCircle className="mr-2 h-4 w-4" /> Ajouter une ligne de lot
        </Button>

        <DialogFooter>
            <Button type="submit" className="mt-4">Enregistrer le permis</Button>
        </DialogFooter>
    </form>
  );
}
