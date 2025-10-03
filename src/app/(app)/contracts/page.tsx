"use client"

import * as React from "react"
import { PlusCircle, ChevronsUpDown, MoreHorizontal, Pencil, Trash2 } from "lucide-react"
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
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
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
} from "@/components/ui/table"
import type { Convention, Exploitant, Lot } from "@/lib/types"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase"
import { collection, doc, addDoc, updateDoc, deleteDoc, query, where } from "firebase/firestore"

export default function ContractsPage() {
  const firestore = useFirestore()

  const conventionsQuery = useMemoFirebase(() => 
    firestore ? collection(firestore, 'conventions') : null, 
    [firestore]
  )
  const { data: conventions } = useCollection<Convention>(conventionsQuery)

  const exploitantsQuery = useMemoFirebase(() =>
    firestore ? collection(firestore, 'exploitants') : null,
    [firestore]
  )
  const { data: exploitants } = useCollection<Exploitant>(exploitantsQuery)
  
  const [selectedConvention, setSelectedConvention] = React.useState<Convention | null>(null)

  const lotsQuery = useMemoFirebase(() => 
    selectedConvention ? query(collection(firestore, 'conventions', selectedConvention.id, 'lots')) : null
  , [firestore, selectedConvention])
  const { data: lots } = useCollection<Lot>(lotsQuery)

  const { toast } = useToast()

  // State for dialogs
  const [dialogs, setDialogs] = React.useState({
    addConvention: false,
    editConvention: false,
    deleteConvention: false,
    addLot: false,
    editLot: false,
    deleteLot: false,
  })
  const [currentConvention, setCurrentConvention] = React.useState<Convention | null>(null)
  const [currentLot, setCurrentLot] = React.useState<Lot | null>(null)

  const getExploitantName = (exploitantId: string) => {
    return exploitants?.find((e) => e.id === exploitantId)?.name || "Inconnu"
  }

  const handleAddOrUpdateConvention = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const conventionData = {
      name: formData.get("name") as string,
      exploitantId: formData.get("exploitantId") as string,
      date: formData.get("date") as string,
      montant: parseFloat(formData.get("montant") as string),
      delai: formData.get("delai") as string,
    }

    if (currentConvention) { // Update
      const conventionRef = doc(firestore, 'conventions', currentConvention.id)
      await updateDoc(conventionRef, conventionData)
      toast({ title: "Convention mise à jour" })
      setDialogs({ ...dialogs, editConvention: false })
    } else { // Add
      await addDoc(collection(firestore, 'conventions'), conventionData)
      toast({ title: "Convention ajoutée" })
      setDialogs({ ...dialogs, addConvention: false })
    }
    setCurrentConvention(null)
  }
  
  const handleDeleteConvention = async () => {
    if (!currentConvention) return
    await deleteDoc(doc(firestore, 'conventions', currentConvention.id))
    toast({ title: "Convention supprimée", variant: "destructive" })
    setDialogs({ ...dialogs, deleteConvention: false })
    setCurrentConvention(null)
    setSelectedConvention(null)
  }

  const handleAddOrUpdateLot = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!selectedConvention) return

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
      etatBois: formData.get("etatBois") as "Sur pied" | "Abattu",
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
    if (!currentLot || !selectedConvention) return
    await deleteDoc(doc(firestore, 'conventions', selectedConvention.id, 'lots', currentLot.id))
    toast({ title: "Lot supprimé", variant: "destructive" })
    setDialogs({ ...dialogs, deleteLot: false })
    setCurrentLot(null)
  }

  const openDialog = (dialog: keyof typeof dialogs, data?: any) => {
    if (dialog.includes('Convention')) setCurrentConvention(data)
    if (dialog.includes('Lot')) setCurrentLot(data)
    setDialogs(prev => ({ ...prev, [dialog]: true }))
  }

  const closeDialog = (dialog: keyof typeof dialogs) => {
    setDialogs(prev => ({ ...prev, [dialog]: false }))
    setCurrentConvention(null)
    setCurrentLot(null)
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
          <Button size="sm" className="ml-auto gap-1" onClick={() => openDialog('addConvention')}>
            <PlusCircle className="h-3.5 w-3.5" />
            <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
              Ajouter une convention
            </span>
          </Button>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nom</TableHead>
                <TableHead>Exploitant</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Délai</TableHead>
                <TableHead className="text-right">Montant</TableHead>
                <TableHead className="w-[40px]"></TableHead>
                <TableHead className="w-[40px] text-right">Actions</TableHead>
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
                  <TableCell>{convention.date}</TableCell>
                   <TableCell>{convention.delai}</TableCell>
                  <TableCell className="text-right">
                    {convention.montant.toLocaleString('fr-DZ', { style: 'currency', currency: 'DZD' })}
                  </TableCell>
                  <TableCell>
                    <ChevronsUpDown className="h-4 w-4 text-muted-foreground" />
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                                <MoreHorizontal className="h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                            <DropdownMenuItem onSelect={() => openDialog('editConvention', convention)}>
                                <Pencil className="mr-2 h-4 w-4" /> Modifier
                            </DropdownMenuItem>
                            <DropdownMenuItem onSelect={() => openDialog('deleteConvention', convention)} className="text-destructive">
                                <Trash2 className="mr-2 h-4 w-4" /> Supprimer
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {selectedConvention && (
         <Card>
            <CardHeader className="flex flex-row items-center">
                <div className="grid gap-2">
                    <CardTitle>Lots pour la convention : {selectedConvention.name}</CardTitle>
                    <CardDescription>Détails des lots pour la convention sélectionnée.</CardDescription>
                </div>
                <Button size="sm" className="ml-auto gap-1" onClick={() => openDialog('addLot')}>
                    <PlusCircle className="h-3.5 w-3.5" />
                    <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                        Ajouter un lot
                    </span>
                </Button>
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
                            <TableHead className="w-[40px] text-right">Actions</TableHead>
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
                                      <Badge variant={lot.etatBois === 'Sur pied' ? 'secondary' : 'default'}>{lot.etatBois}</Badge>
                                    </TableCell>
                                    <TableCell className="text-right">{lot.volumeBoisOeuvreM3.toFixed(2)}</TableCell>
                                    <TableCell className="text-right">{lot.volumeBoisIndustrieM3.toFixed(2)}</TableCell>
                                    <TableCell className="text-right">{lot.volumeBoisChauffageStere.toFixed(1)}</TableCell>
                                    <TableCell className="text-right">{lot.nombrePerches}</TableCell>
                                    <TableCell className="text-right">{lot.nombrePerchettes}</TableCell>
                                    <TableCell className="text-right">
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" size="icon">
                                                    <MoreHorizontal className="h-4 w-4" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent>
                                                <DropdownMenuItem onSelect={() => openDialog('editLot', lot)}>
                                                    <Pencil className="mr-2 h-4 w-4" /> Modifier
                                                </DropdownMenuItem>
                                                <DropdownMenuItem onSelect={() => openDialog('deleteLot', lot)} className="text-destructive">
                                                    <Trash2 className="mr-2 h-4 w-4" /> Supprimer
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </TableCell>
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
      )}

      {/* Convention Add/Edit Dialog */}
      <Dialog open={dialogs.addConvention || dialogs.editConvention} onOpenChange={(isOpen) => !isOpen && closeDialog(dialogs.addConvention ? 'addConvention' : 'editConvention')}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>{currentConvention ? "Modifier" : "Nouvelle"} Convention</DialogTitle>
            <DialogDescription>
              Remplissez les informations pour la convention.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddOrUpdateConvention} className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Nom de la convention</Label>
                    <Input id="name" name="name" defaultValue={currentConvention?.name} placeholder="Convention Annuelle 2024" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="exploitantId">Exploitant</Label>
                    <Select name="exploitantId" defaultValue={currentConvention?.exploitantId} required>
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionnez un exploitant" />
                      </SelectTrigger>
                      <SelectContent>
                        {exploitants?.map((exploitant) => (
                          <SelectItem key={exploitant.id} value={exploitant.id}>
                            {exploitant.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
              </div>
               <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                      <Label htmlFor="date">Date de la convention</Label>
                      <Input id="date" name="date" type="date" defaultValue={currentConvention?.date} required />
                  </div>
                  <div className="space-y-2">
                      <Label htmlFor="delai">Délai d'exploitation</Label>
                      <Input id="delai" name="delai" type="date" defaultValue={currentConvention?.delai} required />
                  </div>
               </div>
               <div className="space-y-2">
                  <Label htmlFor="montant">Montant (DZD)</Label>
                  <Input id="montant" name="montant" type="number" defaultValue={currentConvention?.montant} placeholder="50000" required />
              </div>
              <Button type="submit" className="mt-4">Enregistrer</Button>
          </form>
        </DialogContent>
      </Dialog>
      
      {/* Convention Delete Dialog */}
      <Dialog open={dialogs.deleteConvention} onOpenChange={(isOpen) => !isOpen && closeDialog('deleteConvention')}>
          <DialogContent>
              <DialogHeader>
                  <DialogTitle>Supprimer la convention ?</DialogTitle>
                  <DialogDescription>
                      Cette action est irréversible. Êtes-vous sûr de vouloir supprimer la convention "{currentConvention?.name}" ?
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
                      <Input id="commune" name="commune" defaultValue={currentLot?.commune} placeholder="Strasbourg" required />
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
                      <Input id="espece" name="espece" defaultValue={currentLot?.espece} placeholder="Chêne" required />
                  </div>
                 <div className="space-y-2">
                  <Label htmlFor="etatBois">État du bois</Label>
                  <Select name="etatBois" defaultValue={currentLot?.etatBois} required>
                      <SelectTrigger>
                      <SelectValue placeholder="Sélectionnez un état" />
                      </SelectTrigger>
                      <SelectContent>
                      <SelectItem value="Sur pied">Sur pied</SelectItem>
                      <SelectItem value="Abattu">Abattu</SelectItem>
                      </SelectContent>
                  </Select>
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

    </div>
  )
}

    