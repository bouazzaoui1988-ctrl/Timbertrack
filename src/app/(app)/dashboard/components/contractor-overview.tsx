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
import { Progress } from "@/components/ui/progress"
import type { Convention, Exploitant } from "@/lib/data"

type ContractorOverviewProps = {
  conventions: Convention[]
  exploitants: Exploitant[]
}

export function ContractorOverview({
  conventions,
  exploitants,
}: ContractorOverviewProps) {
  const getExploitantName = (exploitantId: string) => {
    return exploitants.find((c) => c.id === exploitantId)?.name || "Inconnu"
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Vue d'ensemble des exploitants</CardTitle>
        <CardDescription>
          Suivi du volume de bois exploité par convention.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Exploitant</TableHead>
              <TableHead>Convention</TableHead>
              <TableHead className="text-center">Volume Exploité</TableHead>
              <TableHead className="text-right">Progression</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {conventions.map((convention) => (
              <TableRow key={convention.id}>
                <TableCell>
                  <div className="font-medium">
                    {getExploitantName(convention.exploitantId)}
                  </div>
                </TableCell>
                <TableCell>{convention.name}</TableCell>
                <TableCell className="text-center">
                  {convention.exploitedVolume.toFixed(1)} /{" "}
                  {convention.totalVolume.toFixed(1)} m³
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center gap-2">
                    <Progress
                      value={
                        (convention.exploitedVolume / convention.totalVolume) *
                        100
                      }
                      className="h-2 flex-1"
                    />
                    <span className="text-xs text-muted-foreground w-12 text-right">
                      {(
                        (convention.exploitedVolume / convention.totalVolume) *
                        100
                      ).toFixed(0)}
                      %
                    </span>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
