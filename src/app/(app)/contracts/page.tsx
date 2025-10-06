
"use client"

import * as React from "react"
import { PlusCircle, ChevronsUpDown, Pencil, Trash2, ChevronDown, ChevronRight, Printer } from "lucide-react"
import Link from "next/link"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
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
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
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
import type { Convention, Exploitant, Lot, Paiement, Permis, PermisLotDetail, Circonscription } from "@/lib/types"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { useCollection, useFirestore, useMemoFirebase, useUser } from "@/firebase"
import { collection, doc, addDoc, updateDoc, deleteDoc, query, getDocs, writeBatch, where } from "firebase/firestore"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { LoaderCircle } from "lucide-react"

const conventionSchema = z.object({
  name: z.string().min(1, "Le nom est requis"),
  exploitantName: z.string().min(1, "Le nom de l'exploitant est requis"),
  circonscriptionId: z.string().min(1, "La circonscription est requise"),
  dateConvention: z.string().min(1, "La date est requise"),
  dateLancement: z.string().min(1, "La date est requise"),
  montant: z.preprocess(
    (a) => parseFloat(z.string().parse(a)),
    z.number().positive("Le montant doit être positif")
  ),
  delaiInitial: z.preprocess(
    (a) => parseInt(z.string().parse(a), 10),
    z.number().int().positive("Le délai doit être un entier positif")
  ),
});

export default function ContractsPage() {
  const firestore = useFirestore()
  const { user, profile } = useUser()

  const [isLoading, setIsLoading] = React.useState(true);
  const [allConventions, setAllConventions] = React.useState<Convention[]>([]);
  const [filteredConventions, setFilteredConventions] = React.useState<Convention[]>([]);
  const [allLots, setAllLots] = React.useState<Lot[]>([]);

  const exploitantsQuery = useMemoFirebase(() =>
    firestore && user ? collection(firestore, 'exploitants') : null,
    [firestore, user]
  )
  const { data: exploitants } = useCollection<Exploitant>(exploitantsQuery)

  const circonscriptionsQuery = useMemoFirebase(() => 
    firestore ? collection(firestore, 'circonscriptions') : null,
    [firestore]
  );
  const { data: circonscriptions } = useCollection<Circonscription>(circonscriptionsQuery);
  
  const [selectedConvention, setSelectedConvention] = React.useState<Convention | null>(null)

  const isAdmin = profile?.role === 'admin';
  const isChefService = profile?.role === 'chefService';
  const isChefCirconscription = profile?.role === 'chefCirconscription';

  const canManageConventions = isAdmin || isChefService;
  const canManageLots = isAdmin || isChefService;
  const canManagePaiements = isAdmin || isChefCirconscription;
  const canManagePermis = isAdmin || isChefCirconscription;


  // Fetch all conventions and all lots
    React.useEffect(() => {
        const fetchData = async () => {
            if (!firestore || !user) return;
            setIsLoading(true);

            const conventionsSnap = await getDocs(query(collection(firestore, 'conventions')));
            const conventionsData = conventionsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Convention));
            setAllConventions(conventionsData);

            if (conventionsData.length > 0) {
                const lotsPromises = conventionsData.map(c => getDocs(query(collection(firestore, 'conventions', c.id, 'lots'))));
                const lotsSnapshots = await Promise.all(lotsPromises);
                const lotsData = lotsSnapshots.flatMap((snap, index) => 
                    snap.docs.map(doc => ({ id: doc.id, conventionId: conventionsData[index].id, ...doc.data() } as Lot))
                );
                setAllLots(lotsData);
            }
             setIsLoading(false);
        };
        fetchData();
    }, [firestore, user]);

    // Filter conventions based on user profile and fetched lots
    React.useEffect(() => {
        if (isLoading) return;

        if (profile?.role === 'chefCirconscription' && profile.circonscriptionName) {
             const userCirconscriptionId = circonscriptions?.find(c => c.name === profile.circonscriptionName)?.id;
             if (userCirconscriptionId) {
                const relevantConventionIds = new Set(allLots.filter(lot => profile.communes?.includes(lot.commune)).map(l => l.conventionId));
                setFilteredConventions(allConventions.filter(c => relevantConventionIds.has(c.id)));
             } else {
                 setFilteredConventions([]);
             }
        } else {
            setFilteredConventions(allConventions);
        }
        
        // Reset selection if it's no longer in the filtered list
        if (selectedConvention && !filteredConventions.find(c => c.id === selectedConvention.id)) {
            setSelectedConvention(null);
        }

    }, [isLoading, profile, allConventions, allLots, circonscriptions, selectedConvention]);


  const lotsQuery = useMemoFirebase(() => 
    firestore && selectedConvention ? query(collection(firestore, 'conventions', selectedConvention.id, 'lots')) : null
  , [firestore, selectedConvention])
  const { data: rawLots } = useCollection<Lot>(lotsQuery)

  const lots = React.useMemo(() => {
    if (!rawLots) return [];
    if (profile?.role === 'chefCirconscription' && profile.communes) {
        const userCommunes = new Set(profile.communes);
        return rawLots.filter(lot => userCommunes.has(lot.commune));
    }
    return rawLots;
  }, [rawLots, profile]);
  
  const visibleLotIds = React.useMemo(() => new Set(lots.map(l => l.id)), [lots]);

  const paiementsQuery = useMemoFirebase(() =>
    firestore && selectedConvention ? query(collection(firestore, 'conventions', selectedConvention.id, 'paiements')) : null
  , [firestore, selectedConvention])
  const { data: paiements } = useCollection<Paiement>(paiementsQuery)
  
  const permisQuery = useMemoFirebase(() =>
    firestore && selectedConvention ? query(collection(firestore, 'conventions', selectedConvention.id, 'permis')) : null
  , [firestore, selectedConvention])
  const { data: rawPermis } = useCollection<Permis>(permisQuery)

  const permis = React.useMemo(() => {
    if (!rawPermis) return [];
    // For chefCirconscription, filter permis to only show those that contain lots visible to them
    if (isChefCirconscription) {
        return rawPermis.filter(p => (p.detailsLots || []).some(d => visibleLotIds.has(d.lotId)));
    }
    return rawPermis;
  }, [rawPermis, visibleLotIds, isChefCirconscription]);

  const { toast } = useToast()

  // State for dialogs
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
  })
  const [currentConvention, setCurrentConvention] = React.useState<Convention | null>(null)
  const [currentLot, setCurrentLot] = React.useState<Lot | null>(null)
  const [currentPaiement, setCurrentPaiement] = React.useState<Paiement | null>(null)
  const [currentPermis, setCurrentPermis] = React.useState<Permis | null>(null)

  const getExploitantName = (exploitantId: string) => {
    return exploitants?.find((e) => e.id === exploitantId)?.name || "Inconnu"
  }
  
  const getCirconscriptionName = (circonscriptionId: string) => {
    return circonscriptions?.find(c => c.id === circonscriptionId)?.name || "Inconnue";
  }

  const handleAddOrUpdateConvention = async (values: z.infer<typeof conventionSchema>) => {
    if (!firestore) return;
    const { exploitantName, ...conventionData } = values;
    let exploitantId = '';

    const existingExploitant = exploitants?.find(e => e.name === exploitantName);
    if (existingExploitant) {
      exploitantId = existingExploitant.id;
    } else {
      const newExploitantRef = await addDoc(collection(firestore, 'exploitants'), { name: exploitantName });
      exploitantId = newExploitantRef.id;
    }

    const finalConventionData = {
      ...conventionData,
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
      
      const subcollections = ['lots', 'paiements', 'permis', 'realisations'];
      for (const sub of subcollections) {
        const subcollectionSnap = await getDocs(query(collection(firestore, 'conventions', currentConvention.id, sub)));
        subcollectionSnap.forEach((doc) => batch.delete(doc.ref));
      }
      
      const realisationsSnap = await getDocs(query(collection(firestore, 'conventions', currentConvention.id, 'realisations')));
      const ficheNumeros = realisationsSnap.docs.map(d => d.data().numeroFicheNavette);

      if (ficheNumeros.length > 0) {
        const indexQuery = query(collection(firestore, 'ficheNavetteIndex'), where("numero", "in", ficheNumeros));
        const indexSnap = await getDocs(indexQuery);
        indexSnap.forEach(doc => batch.delete(doc.ref));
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

  const openDialog = (dialog: keyof typeof dialogs, data?: any) => {
    if (dialog.includes('Convention')) setCurrentConvention(data)
    if (dialog.includes('Lot')) setCurrentLot(data)
    if (dialog.includes('Paiement')) setCurrentPaiement(data)
    if (dialog.includes('Permis')) setCurrentPermis(data)
    setDialogs(prev => ({ ...prev, [dialog]: true }))
  }

  const closeDialog = (dialog: keyof typeof dialogs) => {
    setDialogs(prev => ({ ...prev, [dialog]: false }))
    setCurrentConvention(null)
    setCurrentLot(null)
    setCurrentPaiement(null)
    setCurrentPermis(null)
  }

  const communes = React.useMemo(() => {
    if (profile?.role === 'chefCirconscription' && profile.communes) {
        return profile.communes;
    }
    const allCommunesFromLots = allLots.map(l => l.commune);
    const defaultCommunes = ["Sidi Ali Benyoub", "Tabia", "Boukhanifis", "Bedrabine El Mokrani", "Chettouane Belaila", "Ben Badis", "Hassi Zahana", "Sidi Daho des Zairs", "Sidi Ali Boussidi", "Lamtar", "Aïn Kada", "Ras El Ma", "Oued Sebaa", "Sidi Chaib", "Marhoum", "Redjem Demouche"];
    return [...new Set([...allCommunesFromLots, ...defaultCommunes])];
  }, [profile, allLots]);
  
  const especes = ["Pin d'Alep", "Eucalyptus", "Chêne vert"];
  
  const totalPermisLots = permis?.reduce((acc, p) => acc.concat(p.detailsLots || []), [] as PermisLotDetail[]);
  const totalPermisBO = totalPermisLots?.reduce((sum, d) => sum + (d.volumeBoisOeuvreM3 || 0), 0) || 0;
  const totalPermisBI = totalPermisLots?.reduce((sum, d) => sum + (d.volumeBoisIndustrieM3 || 0), 0) || 0;
  const totalPermisBC = totalPermisLots?.reduce((sum, d) => sum + (d.volumeBoisChauffageStere || 0), 0) || 0;
  const totalPermisPerches = totalPermisLots?.reduce((sum, d) => sum + (d.nombrePerches || 0), 0) || 0;
  const totalPermisPerchettes = totalPermisLots?.reduce((sum, d) => sum + (d.nombrePerchettes || 0), 0) || 0;
  const uniqueLotsInPermis = new Set(totalPermisLots?.map(d => d.lotId));

  if (isLoading) {
    return (
        <div className="flex h-full w-full items-center justify-center p-8">
            <LoaderCircle className="h-10 w-10 animate-spin text-primary" />
        </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <Card>
        <CardHeader className="flex flex-row items-center">
          <div className="grid gap-2">
            <CardTitle>Conventions de Vente de Bois</CardTitle>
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
                <TableHead>Date Convention</TableHead>
                <TableHead>Délai (jours)</TableHead>
                <TableHead className="text-right">Montant</TableHead>
                <TableHead className="w-[40px]"></TableHead>
                {canManageConventions && <TableHead className="w-auto text-right">Actions</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredConventions?.map((convention) => (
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
                  <TableCell>{convention.dateConvention}</TableCell>
                   <TableCell>{convention.delaiInitial}</TableCell>
                  <TableCell className="text-right">
                    {convention.montant.toLocaleString('fr-DZ', { style: 'currency', currency: 'DZD' })}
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
                              permis.map((p) => <PermisRow key={p.id} permis={p} conventionId={selectedConvention.id} lots={lots || []} openDialog={openDialog} canManagePermis={canManagePermis} />)
                          ) : (
                              <TableRow>
                                  <TableCell colSpan={11} className="text-center">Aucun permis trouvé pour cette convention.</TableCell>
                              </TableRow>
                          )}
                      </TableBody>
                      <TableFooter>
                          <TableRow>
                              <TableCell colSpan={5} className="font-bold text-right">Totaux Généraux</TableCell>
                              <TableCell className="text-right font-bold">{(totalPermisBO || 0).toFixed(2)}</TableCell>
                              <TableCell className="text-right font-bold">{(totalPermisBI || 0).toFixed(2)}</TableCell>
                              <TableCell className="text-right font-bold">{(totalPermisBC || 0).toFixed(1)}</TableCell>
                              <TableCell className="text-right font-bold">{totalPermisPerches || 0}</TableCell>
                              <TableCell className="text-right font-bold">{totalPermisPerchettes || 0}</TableCell>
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
            <Card>
              <CardHeader>
                <CardTitle>Délai d'exploitation</CardTitle>
                <CardDescription>
                  Détails du délai d'exploitation pour la convention: {selectedConvention.name}.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p>Le contenu du volet du délai sera bientôt disponible.</p>
              </CardContent>
            </Card>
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
          exploitants={exploitants}
          circonscriptions={circonscriptions}
          getExploitantName={getExploitantName}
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
                          {communes.map(commune => (
                            <SelectItem key={commune} value={commune}>{commune}</SelectItem>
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

    </div>
  )
}

function ConventionForm({
  isOpen,
  onClose,
  onSubmit,
  convention,
  exploitants,
  circonscriptions,
  getExploitantName,
}: {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (values: z.infer<typeof conventionSchema>) => Promise<void>;
  convention: Convention | null;
  exploitants: Exploitant[] | null;
  circonscriptions: Circonscription[] | null;
  getExploitantName: (id: string) => string;
}) {
  const form = useForm<z.infer<typeof conventionSchema>>({
    resolver: zodResolver(conventionSchema),
    defaultValues: {
      name: convention?.name || "",
      exploitantName: convention ? getExploitantName(convention.exploitantId) : "",
      circonscriptionId: convention?.circonscriptionId || "",
      dateConvention: convention?.dateConvention || "",
      dateLancement: convention?.dateLancement || "",
      montant: convention?.montant || 0,
      delaiInitial: convention?.delaiInitial || 0,
    },
  });

  const { formState: { isSubmitting } } = form;

  React.useEffect(() => {
    form.reset({
      name: convention?.name || "",
      exploitantName: convention ? getExploitantName(convention.exploitantId) : "",
      circonscriptionId: convention?.circonscriptionId || "",
      dateConvention: convention?.dateConvention || "",
      dateLancement: convention?.dateLancement || "",
      montant: convention?.montant || 0,
      delaiInitial: convention?.delaiInitial || 0,
    });
  }, [isOpen, convention, form, getExploitantName]);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px]">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <DialogHeader>
              <DialogTitle>{convention ? "Modifier" : "Nouvelle"} Convention</DialogTitle>
              <DialogDescription>Remplissez les informations pour la convention.</DialogDescription>
            </DialogHeader>
            
            <FormField
              control={form.control}
              name="circonscriptionId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Circonscription</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value} required>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionnez une circonscription" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {circonscriptions?.filter(c => c.name === 'Sidi Ali Benyoub' || c.name === 'Ras El Ma').map(c => (
                        <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nom de la convention</FormLabel>
                    <FormControl><Input placeholder="Convention Annuelle 2024" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <FormField
                control={form.control}
                name="exploitantName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Exploitant</FormLabel>
                    <FormControl><Input placeholder="Nom de l'exploitant" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
               <FormField
                control={form.control}
                name="dateConvention"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Date de la convention</FormLabel>
                    <FormControl><Input type="date" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <FormField
                control={form.control}
                name="dateLancement"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Date de lancement</FormLabel>
                    <FormControl><Input type="date" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="delaiInitial"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Délai initial (jours)</FormLabel>
                    <FormControl><Input type="number" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="montant"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Montant (DZD)</FormLabel>
                    <FormControl><Input type="number" step="0.01" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>Annuler</Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />}
                Enregistrer
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}


function PermisRow({ permis, conventionId, lots, openDialog, canManagePermis }: { permis: Permis, conventionId: string, lots: Lot[], openDialog: (dialog: any, data?: any) => void, canManagePermis: boolean }) {
  const [isOpen, setIsOpen] = React.useState(false);

  const safeDetailsLots = permis.detailsLots || [];
  const totalBO = safeDetailsLots.reduce((sum, d) => sum + (d.volumeBoisOeuvreM3 || 0), 0);
  const totalBI = safeDetailsLots.reduce((sum, d) => sum + (d.volumeBoisIndustrieM3 || 0), 0);
  const totalBC = safeDetailsLots.reduce((sum, d) => sum + (d.volumeBoisChauffageStere || 0), 0);
  const totalPerches = safeDetailsLots.reduce((sum, d) => sum + (d.nombrePerches || 0), 0);
  const totalPerchettes = safeDetailsLots.reduce((sum, d) => sum + (d.nombrePerchettes || 0), 0);
  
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
                <TableCell><Badge variant="outline">{permis.type}</Badge></TableCell>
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
                <TableCell className="text-right">{(totalBO || 0).toFixed(2)}</TableCell>
                <TableCell className="text-right">{(totalBI || 0).toFixed(2)}</TableCell>
                <TableCell className="text-right">{(totalBC || 0).toFixed(1)}</TableCell>
                <TableCell className="text-right">{totalPerches || 0}</TableCell>
                <TableCell className="text-right">{totalPerchettes || 0}</TableCell>
                <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="icon" asChild>
                           <Link href={`/print/contracts/${conventionId}/permis/${permis.id}`}>
                              <Printer className="h-4 w-4" />
                           </Link>
                        </Button>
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
                                                <TableCell className="text-right">{(detail.volumeBoisOeuvreM3 || 0).toFixed(2)}</TableCell>
                                                <TableCell className="text-right">{(detail.volumeBoisIndustrieM3 || 0).toFixed(2)}</TableCell>
                                                <TableCell className="text-right">{(detail.volumeBoisChauffageStere || 0).toFixed(1)}</TableCell>
                                                <TableCell className="text-right">{detail.nombrePerches || 0}</TableCell>
                                                <TableCell className="text-right">{detail.nombrePerchettes || 0}</TableCell>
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
  })

  const [detailsLots, setDetailsLots] = React.useState<PermisLotDetail[]>(currentPermis?.detailsLots || []);
  const selectedPaiement = paiements?.find(p => p.id === commonData.paiementId);

  const handleCommonDataChange = (e: React.ChangeEvent<HTMLInputElement> | string, name: keyof typeof commonData) => {
    if (typeof e === 'string') {
        setCommonData(prev => ({ ...prev, [name]: e }));
    } else {
        setCommonData(prev => ({ ...prev, [name]: e.target.value }));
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
