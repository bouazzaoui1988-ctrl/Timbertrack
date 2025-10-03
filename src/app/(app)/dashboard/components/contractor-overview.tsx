"use client"
import * as React from "react"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import type { Convention, Exploitant, Lot } from "@/lib/types"

type ContractorOverviewProps = {
  conventions: Convention[]
  exploitants: Exploitant[]
  lots: Lot[]
}

export function ContractorOverview({
  conventions,
  exploitants,
  lots
}: ContractorOverviewProps) {
  const getExploitantName = (exploitantId: string) => {
    return exploitants.find((c) => c.id === exploitantId)?.name || "Inconnu"
  }

  const getConventionVolume = (conventionId: string) => {
    return lots
      .filter((lot) => lot.conventionId === conventionId)
      .reduce((total, lot) => total + lot.volumeBoisOeuvreM3, 0)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Vue d'ensemble des exploitants</CardTitle>
        <CardDescription>
          Suivi du volume de bois d'oeuvre par convention.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Exploitant</TableHead>
              <TableHead>Convention</TableHead>
              <TableHead className="text-right">Volume de Bois d'Oeuvre (m³)</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {conventions.map((convention) => {
              const totalVolume = getConventionVolume(convention.id)
              return (
                <TableRow key={convention.id}>
                  <TableCell>
                    <div className="font-medium">
                      {getExploitantName(convention.exploitantId)}
                    </div>
                  </TableCell>
                  <TableCell>{convention.name}</TableCell>
                  <TableCell className="text-right">
                    {totalVolume.toFixed(2)} m³
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
