
"use client";

import * as React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Convention, Lot, Permis, FicheNavette } from "@/lib/types";

type ConventionSummaryProps = {
  conventions: Convention[];
  allLots: Lot[];
  allPermis: Permis[];
  allFiches: FicheNavette[];
};

type SummaryData = {
    prevu: number;
    autorise: number;
    realise: number;
};

export function ConventionSummary({
  conventions,
  allLots,
  allPermis,
  allFiches,
}: ConventionSummaryProps) {
  const [selectedConventionId, setSelectedConventionId] = React.useState<string | null>(null);
  const [selectedLotId, setSelectedLotId] = React.useState<string>('all');

  const lotsForSelectedConvention = React.useMemo(() => {
    if (!selectedConventionId) return [];
    return allLots.filter(l => l.conventionId === selectedConventionId);
  }, [selectedConventionId, allLots]);
  
  const summary = React.useMemo(() => {
    if (!selectedConventionId) return null;

    const isLotFiltered = selectedLotId !== 'all';
    
    // 1. Filter lots based on selection
    const lots = isLotFiltered 
      ? allLots.filter(l => l.id === selectedLotId)
      : allLots.filter(l => l.conventionId === selectedConventionId);
    
    const lotIds = new Set(lots.map(l => l.id));

    // 2. Filter permis details and fiches volumes based on the selected lots
    const permis = allPermis.filter(p => p.conventionId === selectedConventionId && p.type === 'Exploiter' && !p.isAvenant);
    const fiches = allFiches.filter(f => f.conventionId === selectedConventionId);

    const permisLots = permis.flatMap(p => p.detailsLots || []).filter(detail => lotIds.has(detail.lotId));
    const realisationsVolumes = fiches.flatMap(f => f.volumes || []).filter(volume => lotIds.has(volume.lotId));

    // 3. Calculate totals based on filtered data
    const prevuBO = lots.reduce((acc, lot) => acc + (lot.volumeBoisOeuvreM3 || 0), 0);
    const prevuBI = lots.reduce((acc, lot) => acc + (lot.volumeBoisIndustrieM3 || 0), 0);
    const prevuBC = lots.reduce((acc, lot) => acc + (lot.volumeBoisChauffageStere || 0), 0);
    const prevuPerches = lots.reduce((acc, lot) => acc + (lot.nombrePerches || 0), 0);
    const prevuPerchettes = lots.reduce((acc, lot) => acc + (lot.nombrePerchettes || 0), 0);

    const autoriseBO = permisLots.reduce((acc, l) => acc + (l.volumeBoisOeuvreM3 || 0), 0);
    const autoriseBI = permisLots.reduce((acc, l) => acc + (l.volumeBoisIndustrieM3 || 0), 0);
    const autoriseBC = permisLots.reduce((acc, l) => acc + (l.volumeBoisChauffageStere || 0), 0);
    const autorisePerches = permisLots.reduce((acc, l) => acc + (l.nombrePerches || 0), 0);
    const autorisePerchettes = permisLots.reduce((acc, l) => acc + (l.nombrePerchettes || 0), 0);
    
    const realiseBO = realisationsVolumes.reduce((acc, v) => acc + (v.volumeBoisOeuvreM3 || 0), 0);
    const realiseBI = realisationsVolumes.reduce((acc, v) => acc + (v.volumeBoisIndustrieM3 || 0), 0);
    const realiseBC = realisationsVolumes.reduce((acc, v) => acc + (v.volumeBoisChauffageStere || 0), 0);
    const realisePerches = realisationsVolumes.reduce((acc, v) => acc + (v.nombrePerches || 0), 0);
    const realisePerchettes = realisationsVolumes.reduce((acc, v) => acc + (v.nombrePerchettes || 0), 0);

    return {
        bo: { prevu: prevuBO, autorise: autoriseBO, realise: realiseBO },
        bi: { prevu: prevuBI, autorise: autoriseBI, realise: realiseBI },
        bc: { prevu: prevuBC, autorise: autoriseBC, realise: realiseBC },
        perches: { prevu: prevuPerches, autorise: autorisePerches, realise: realisePerches },
        perchettes: { prevu: prevuPerchettes, autorise: autorisePerchettes, realise: realisePerchettes },
    };
  }, [selectedConventionId, selectedLotId, allLots, allPermis, allFiches]);
  
  const handleConventionChange = (conventionId: string) => {
    setSelectedConventionId(conventionId);
    setSelectedLotId('all'); // Reset lot filter when convention changes
  };


  const renderRow = (title: string, data: SummaryData, unit: string, decimals: number = 2) => {
    const reste = data.autorise - data.realise;
    return (
        <TableRow>
            <TableHead>{title} ({unit})</TableHead>
            <TableCell className="text-right">{data.prevu.toFixed(decimals)}</TableCell>
            <TableCell className="text-right">{data.autorise.toFixed(decimals)}</TableCell>
            <TableCell className="text-right">{data.realise.toFixed(decimals)}</TableCell>
            <TableCell className={`text-right font-bold ${reste < 0 ? 'text-red-600' : 'text-green-600'}`}>{reste.toFixed(decimals)}</TableCell>
        </TableRow>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Analyse par Convention et Lot</CardTitle>
        <CardDescription>
          Sélectionnez une convention et un lot pour voir le comparatif des volumes.
        </CardDescription>
        <div className="pt-2 flex gap-4">
            <Select onValueChange={handleConventionChange} value={selectedConventionId || undefined}>
                <SelectTrigger className="w-[300px]">
                    <SelectValue placeholder="Sélectionner une convention..." />
                </SelectTrigger>
                <SelectContent>
                    {conventions.map(c => (
                        <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                    ))}
                </SelectContent>
            </Select>
            {selectedConventionId && (
              <Select onValueChange={setSelectedLotId} value={selectedLotId}>
                <SelectTrigger className="w-[250px]">
                  <SelectValue placeholder="Sélectionner un lot..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les lots</SelectItem>
                  {lotsForSelectedConvention.map(lot => (
                    <SelectItem key={lot.id} value={lot.id}>
                      Lot N°{lot.numero} - {lot.foret}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
        </div>
      </CardHeader>
      <CardContent>
        {selectedConventionId && summary ? (
             <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead className="w-[200px]">Catégorie</TableHead>
                        <TableHead className="text-right">Volume Prévu</TableHead>
                        <TableHead className="text-right">Volume Autorisé (Permis)</TableHead>
                        <TableHead className="text-right">Volume Réalisé</TableHead>
                        <TableHead className="text-right">Reste à exploiter</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {renderRow("Bois d'Oeuvre", summary.bo, "m³", 2)}
                    {renderRow("Bois d'Industrie", summary.bi, "m³", 2)}
                    {renderRow("Bois de Chauffage", summary.bc, "st", 1)}
                    {renderRow("Perches", summary.perches, "U", 0)}
                    {renderRow("Perchettes", summary.perchettes, "U", 0)}
                </TableBody>
            </Table>
        ) : (
            <div className="text-center text-muted-foreground py-8">
                Veuillez sélectionner une convention pour afficher le résumé.
            </div>
        )}
      </CardContent>
    </Card>
  );
}
