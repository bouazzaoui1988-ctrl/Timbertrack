"use client"

import * as React from "react"
import { PlusCircle } from "lucide-react"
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
import { conventions as initialConventions, contractors } from "@/lib/data"
import type { Convention, Contractor } from "@/lib/data"

export default function ContractsPage() {
  const [conventions, setConventions] = React.useState(initialConventions)
  const [open, setOpen] = React.useState(false)
  const { toast } = useToast()

  const getContractorName = (contractorId: string) => {
    return contractors.find((c) => c.id === contractorId)?.name || "Inconnu"
  }

  const handleAddContract = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const newConvention: Convention = {
      id: `CONV-${String(conventions.length + 1).padStart(3, "0")}`,
      name: formData.get("name") as string,
      contractorId: formData.get("contractorId") as string,
      totalVolume: parseFloat(formData.get("totalVolume") as string),
      exploitedVolume: 0,
    }
    setConventions([newConvention, ...conventions])
    setOpen(false)
    toast({
      title: "Contrat Ajouté",
      description: `Le nouveau contrat "${newConvention.name}" a été créé.`,
    })
  }

  return (
    <div className="flex flex-col gap-8">
      <Card>
        <CardHeader className="flex flex-row items-center">
          <div className="grid gap-2">
            <CardTitle>Gestion des Contrats</CardTitle>
            <CardDescription>
              Ajouter, modifier ou supprimer des contrats d'exploitation.
            </CardDescription>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button asChild size="sm" className="ml-auto gap-1">
                <div className="cursor-pointer">
                  <PlusCircle className="h-3.5 w-3.5" />
                  <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                    Ajouter un contrat
                  </span>
                </div>
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Nouveau Contrat</DialogTitle>
                <DialogDescription>
                  Remplissez les informations pour le nouveau contrat.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleAddContract} className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="name" className="text-right">
                    Nom du contrat
                  </Label>
                  <Input
                    id="name"
                    name="name"
                    placeholder="Contrat Annuel 2024"
                    className="col-span-3"
                    required
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="contractorId" className="text-right">
                    Entrepreneur
                  </Label>
                  <Select name="contractorId" required>
                    <SelectTrigger className="col-span-3">
                      <SelectValue placeholder="Sélectionnez un entrepreneur" />
                    </SelectTrigger>
                    <SelectContent>
                      {contractors.map((contractor) => (
                        <SelectItem key={contractor.id} value={contractor.id}>
                          {contractor.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="totalVolume" className="text-right">
                    Volume Total (m³)
                  </Label>
                  <Input
                    id="totalVolume"
                    name="totalVolume"
                    type="number"
                    step="0.1"
                    placeholder="1000.0"
                    className="col-span-3"
                    required
                  />
                </div>
                <Button type="submit">Enregistrer le contrat</Button>
              </form>
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nom du contrat</TableHead>
                <TableHead>Entrepreneur</TableHead>
                <TableHead className="text-right">Volume Total (m³)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {conventions.map((convention) => (
                <TableRow key={convention.id}>
                  <TableCell className="font-medium">{convention.name}</TableCell>
                  <TableCell>
                    {getContractorName(convention.contractorId)}
                  </TableCell>
                  <TableCell className="text-right">
                    {convention.totalVolume.toFixed(1)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
