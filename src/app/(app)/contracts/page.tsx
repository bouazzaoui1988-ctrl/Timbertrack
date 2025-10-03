"use client"

import * as React from "react"
import { PlusCircle, ChevronsUpDown } from "lucide-react"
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
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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
} from "@/components/ui/table"
import { conventions as initialConventions, exploitants, lots as initialLots } from "@/lib/data"
import type { Convention, Exploitant, Lot } from "@/lib/data"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"


export default function ContractsPage() {
  const [conventions, setConventions] = React.useState(initialConventions)
  const [lots, setLots] = React.useState(initialLots)
  const [selectedConvention, setSelectedConvention] = React.useState<Convention | null>(conventions[0] || null)
  const [openConventionDialog, setOpenConventionDialog] = React.useState(false)
  const [openLotDialog, setOpenLotDialog] = React.useState(false)

  const { toast } = useToast()

  const getExploitantName = (exploitantId: string) => {
    return exploitants.find((e) => e.id === exploitantId)?.name || "Inconnu"
  }

  const handleAddConvention = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const newConvention: Convention = {
      id: `CONV-${String(conventions.length + 1).padStart(3, "0")}`,
      name: formData.get("name") as string,
      exploitantId: formData.get("exploitantId") as string,
      date: formData.get("date") as string,
      montant: parseFloat(formData.get("montant") as string),
      delai: formData.get("delai") as string,
    }
    setConventions([newConvention, ...conventions])
    setOpenConventionDialog(false)
    toast({
      title: "Convention Ajoutée",
      description: `La nouvelle convention "${newConvention.name}" a été créée.`,
    })
  }

  const handleAddLot = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!selectedConvention) return

    const formData = new FormData(event.currentTarget)
    const newLot: Lot = {
      id: `LOT-${String(lots.length + 1).padStart(3, '0')}`,
      conventionId: selectedConvention.id,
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
    
    setLots([newLot, ...lots]);
    setOpenLotDialog(false);
    toast({
      title: "Lot Ajouté",
      description: `Le lot n°${newLot.numero} a été ajouté à la convention ${selectedConvention.name}.`,
    });
  }
  
  const filteredLots = selectedConvention ? lots.filter(lot => lot.conventionId === selectedConvention.id) : [];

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
          <Dialog open={openConventionDialog} onOpenChange={setOpenConventionDialog}>
            <DialogTrigger asChild>
              <Button asChild size="sm" className="ml-auto gap-1">
                <div className="cursor-pointer">
                  <PlusCircle className="h-3.5 w-3.5" />
                  <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                    Ajouter une convention
                  </span>
                </div>
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px]">
              <DialogHeader>
                <DialogTitle>Nouvelle Convention</DialogTitle>
                <DialogDescription>
                  Remplissez les informations pour la nouvelle convention de vente de bois.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleAddConvention} className="grid gap-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Nom de la convention</Label>
                      <Input id="name" name="name" placeholder="Convention Annuelle 2024" required />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="exploitantId">Exploitant</Label>
                      <Select name="exploitantId" required>
                        <SelectTrigger>
                          <SelectValue placeholder="Sélectionnez un exploitant" />
                        </SelectTrigger>
                        <SelectContent>
                          {exploitants.map((exploitant) => (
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
                        <Input id="date" name="date" type="date" required />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="delai">Délai d'exploitation</Label>
                        <Input id="delai" name="delai" type="date" required />
                    </div>
                 </div>
                 <div className="space-y-2">
                    <Label htmlFor="montant">Montant (EUR)</Label>
                    <Input id="montant" name="montant" type="number" placeholder="50000" required />
                </div>
                <Button type="submit" className="mt-4">Enregistrer la convention</Button>
              </form>
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Numéro</TableHead>
                <TableHead>Nom</TableHead>
                <TableHead>Exploitant</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Délai</TableHead>
                <TableHead className="text-right">Montant</TableHead>
                <TableHead className="w-[40px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {conventions.map((convention) => (
                <TableRow 
                  key={convention.id}
                  onClick={() => setSelectedConvention(convention)}
                  className={cn("cursor-pointer", selectedConvention?.id === convention.id && "bg-muted/50")}
                >
                  <TableCell className="font-medium">{convention.id}</TableCell>
                  <TableCell>{convention.name}</TableCell>
                  <TableCell>
                    {getExploitantName(convention.exploitantId)}
                  </TableCell>
                  <TableCell>{convention.date}</TableCell>
                   <TableCell>{convention.delai}</TableCell>
                  <TableCell className="text-right">
                    {convention.montant.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}
                  </TableCell>
                   <TableCell>
                    <ChevronsUpDown className="h-4 w-4 text-muted-foreground" />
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
                 <Dialog open={openLotDialog} onOpenChange={setOpenLotDialog}>
                    <DialogTrigger asChild>
                    <Button size="sm" className="ml-auto gap-1">
                        <PlusCircle className="h-3.5 w-3.5" />
                        <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                            Ajouter un lot
                        </span>
                    </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[800px]">
                        <DialogHeader>
                            <DialogTitle>Nouveau Lot</DialogTitle>
                            <DialogDescription>
                                Ajouter les détails du lot pour la convention "{selectedConvention.name}".
                            </DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleAddLot} className="grid gap-4 py-4">
                           <div className="grid grid-cols-3 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="numero">N° Lot</Label>
                                    <Input id="numero" name="numero" placeholder="A-201" required />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="commune">Commune</Label>
                                    <Input id="commune" name="commune" placeholder="Strasbourg" required />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="foret">Forêt</Label>
                                    <Input id="foret" name="foret" placeholder="Forêt Noire" required />
                                </div>
                            </div>
                             <div className="grid grid-cols-3 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="lieuDit">Lieu-dit</Label>
                                    <Input id="lieuDit" name="lieuDit" placeholder="Parcelle 22" required />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="espece">Espèce</Label>
                                    <Input id="espece" name="espece" placeholder="Chêne" required />
                                </div>
                               <div className="space-y-2">
                                <Label htmlFor="etatBois">État du bois</Label>
                                <Select name="etatBois" required>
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
                                    <Input id="volumeBoisOeuvreM3" name="volumeBoisOeuvreM3" type="number" step="0.01" defaultValue="0" required />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="volumeBoisIndustrieM3">Vol. BI (m³)</Label>
                                    <Input id="volumeBoisIndustrieM3" name="volumeBoisIndustrieM3" type="number" step="0.01" defaultValue="0" required />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="volumeBoisChauffageStere">Vol. BC (st)</Label>
                                    <Input id="volumeBoisChauffageStere" name="volumeBoisChauffageStere" type="number" step="0.1" defaultValue="0" required />
                                </div>
                            </div>
                             <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="nombrePerches">Nombre de Perches</Label>
                                    <Input id="nombrePerches" name="nombrePerches" type="number" defaultValue="0" required />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="nombrePerchettes">Nombre de Perchettes</Label>
                                    <Input id="nombrePerchettes" name="nombrePerchettes" type="number" defaultValue="0" required />
                                </div>
                            </div>
                            <Button type="submit" className="mt-4">Enregistrer le lot</Button>
                        </form>
                    </DialogContent>
                </Dialog>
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
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {filteredLots.length > 0 ? (
                            filteredLots.map((lot) => (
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
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={11} className="text-center">Aucun lot trouvé pour cette convention.</TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </CardContent>
         </Card>
      )}
    </div>
  )
}
