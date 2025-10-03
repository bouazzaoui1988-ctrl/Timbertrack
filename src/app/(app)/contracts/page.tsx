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


export default function ContractsPage() {
  const [conventions, setConventions] = React.useState(initialConventions)
  const [lots, setLots] = React.useState(initialLots)
  const [selectedConvention, setSelectedConvention] = React.useState<Convention | null>(conventions[0] || null)
  const [open, setOpen] = React.useState(false)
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
      totalVolume: parseFloat(formData.get("totalVolume") as string),
      date: formData.get("date") as string,
      montant: parseFloat(formData.get("montant") as string),
      delai: formData.get("delai") as string,
      exploitedVolume: 0,
    }
    setConventions([newConvention, ...conventions])
    setOpen(false)
    toast({
      title: "Convention Ajoutée",
      description: `La nouvelle convention "${newConvention.name}" a été créée.`,
    })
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
          <Dialog open={open} onOpenChange={setOpen}>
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
                 <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="montant">Montant (EUR)</Label>
                        <Input id="montant" name="montant" type="number" placeholder="50000" required />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="totalVolume">Volume Total (m³)</Label>
                        <Input id="totalVolume" name="totalVolume" type="number" step="0.1" placeholder="1000.0" required />
                    </div>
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
                <TableHead className="text-right">Volume Total (m³)</TableHead>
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
                  <TableCell className="text-right">
                    {convention.totalVolume.toFixed(1)}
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
            <CardHeader>
                <CardTitle>Lots pour la convention : {selectedConvention.name}</CardTitle>
                <CardDescription>Détails des lots titulaires pour la convention sélectionnée.</CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Numéro du Lot</TableHead>
                            <TableHead className="text-right">Volume (m³)</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {filteredLots.length > 0 ? (
                            filteredLots.map((lot) => (
                                <TableRow key={lot.id}>
                                    <TableCell className="font-medium">{lot.numero}</TableCell>
                                    <TableCell className="text-right">{lot.volume.toFixed(1)}</TableCell>
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={2} className="text-center">Aucun lot trouvé pour cette convention.</TableCell>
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
