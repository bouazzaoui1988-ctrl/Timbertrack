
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Convention, Lot, Permis, FicheNavette, Exploitant, Paiement, ConventionStatusData } from "@/lib/types";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

type ConventionStatusReportProps = {
  conventions: Convention[];
  exploitants: Exploitant[];
  allLots: Lot[];
  allPermis: Permis[];
  allFiches: FicheNavette[];
  allPaiements: Paiement[];
  circonscriptionName?: string;
};

type SummaryRow = {
  prevu: number;
  autorise: number;
  realise: number;
};

export function ConventionStatusReport({
  conventions,
  exploitants,
  allLots,
  allPermis,
  allFiches,
  allPaiements,
  circonscriptionName
}: ConventionStatusReportProps) {
  const [selectedConventionId, setSelectedConventionId] = React.useState<string | null>(null);

  const reportData = React.useMemo<ConventionStatusData | null>(() => {
    if (!selectedConventionId) return null;

    const convention = conventions.find(c => c.id === selectedConventionId);
    if (!convention) return null;

    const exploitant = exploitants.find(e => e.id === convention.exploitantId);
    const lots = allLots.filter(l => l.conventionId === selectedConventionId);
    const permis = allPermis.filter(p => p.conventionId === selectedConventionId && p.type === 'Exploiter' && !p.isAvenant);
    const fiches = allFiches.filter(f => f.conventionId === selectedConventionId);
    const paiements = allPaiements.filter(p => p.conventionId === selectedConventionId);

    const lotIds = new Set(lots.map(l => l.id));
    const permisLots = permis.flatMap(p => p.detailsLots || []).filter(detail => lotIds.has(detail.lotId));
    const realisationsVolumes = fiches.flatMap(f => f.volumes || []).filter(volume => lotIds.has(volume.lotId));

    const volumeSummary = {
        bo: { 
            prevu: lots.reduce((acc, lot) => acc + (lot.volumeBoisOeuvreM3 || 0), 0),
            autorise: permisLots.reduce((acc, l) => acc + (l.volumeBoisOeuvreM3 || 0), 0),
            realise: realisationsVolumes.reduce((acc, v) => acc + (v.volumeBoisOeuvreM3 || 0), 0),
        },
        bi: {
            prevu: lots.reduce((acc, lot) => acc + (lot.volumeBoisIndustrieM3 || 0), 0),
            autorise: permisLots.reduce((acc, l) => acc + (l.volumeBoisIndustrieM3 || 0), 0),
            realise: realisationsVolumes.reduce((acc, v) => acc + (v.volumeBoisIndustrieM3 || 0), 0),
        },
        bc: {
            prevu: lots.reduce((acc, lot) => acc + (lot.volumeBoisChauffageStere || 0), 0),
            autorise: permisLots.reduce((acc, l) => acc + (l.volumeBoisChauffageStere || 0), 0),
            realise: realisationsVolumes.reduce((acc, v) => acc + (v.volumeBoisChauffageStere || 0), 0),
        },
        perches: {
            prevu: lots.reduce((acc, lot) => acc + (lot.nombrePerches || 0), 0),
            autorise: permisLots.reduce((acc, l) => acc + (l.nombrePerches || 0), 0),
            realise: realisationsVolumes.reduce((acc, v) => acc + (v.nombrePerches || 0), 0),
        },
        perchettes: {
            prevu: lots.reduce((acc, lot) => acc + (lot.nombrePerchettes || 0), 0),
            autorise: permisLots.reduce((acc, l) => acc + (l.nombrePerchettes || 0), 0),
            realise: realisationsVolumes.reduce((acc, v) => acc + (v.nombrePerchettes || 0), 0),
        },
    };
    
    const totalPaye = paiements.reduce((sum, p) => sum + p.montantPaiement, 0);

    const financialSummary = {
        montantConvention: convention.montant,
        totalPaye: totalPaye,
        resteAPayer: convention.montant - totalPaye,
        paiements: paiements.map(p => ({
            numeroOrdre: p.numeroOrdre,
            date: p.datePaiement,
            montant: p.montantPaiement,
            code: p.codePaiement
        }))
    }

    return {
        conventionName: convention.name,
        exploitantName: exploitant?.name || "Inconnu",
        volumeSummary,
        financialSummary
    }

  }, [selectedConventionId, conventions, exploitants, allLots, allPermis, allFiches, allPaiements]);
  
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('fr-DZ', { style: 'currency', currency: 'DZD', minimumFractionDigits: 2 }).format(amount);
  }

  const renderRow = (title: string, data: SummaryRow, unit: string, decimals: number = 2) => {
    const reste = data.autorise - data.realise;
    const taux = data.autorise > 0 ? (data.realise / data.autorise) * 100 : 0;
    return (
        <TableRow>
            <TableHead>{title} ({unit})</TableHead>
            <TableCell className="text-right">{data.prevu.toFixed(decimals)}</TableCell>
            <TableCell className="text-right">{data.autorise.toFixed(decimals)}</TableCell>
            <TableCell className="text-right">{data.realise.toFixed(decimals)}</TableCell>
            <TableCell className={`text-right font-bold ${reste < 0 ? 'text-red-600' : 'text-green-600'}`}>{reste.toFixed(decimals)}</TableCell>
            <TableCell className="text-right font-semibold">{taux.toFixed(1)}%</TableCell>
        </TableRow>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Fiche Signalétique par Convention</CardTitle>
        <CardDescription>
          Sélectionnez une convention pour afficher son état de suivi détaillé.
        </CardDescription>
        <div className="pt-2">
          <Select onValueChange={setSelectedConventionId} value={selectedConventionId || undefined}>
            <SelectTrigger className="w-[300px]">
              <SelectValue placeholder="Sélectionner une convention..." />
            </SelectTrigger>
            <SelectContent>
              {conventions.map(c => (
                <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent>
        {reportData ? (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card>
                    <CardHeader>
                        <CardTitle>Situation Physique</CardTitle>
                        <CardDescription>Avancement des volumes exploités</CardDescription>
                    </CardHeader>
                    <CardContent>
                         <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-[200px]">Catégorie</TableHead>
                                    <TableHead className="text-right">Prévu</TableHead>
                                    <TableHead className="text-right">Autorisé</TableHead>
                                    <TableHead className="text-right">Réalisé</TableHead>
                                    <TableHead className="text-right">Reste</TableHead>
                                    <TableHead className="text-right">Taux (%)</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {renderRow("Bois d'Oeuvre", reportData.volumeSummary.bo, "m³", 2)}
                                {renderRow("Bois d'Industrie", reportData.volumeSummary.bi, "m³", 2)}
                                {renderRow("Bois de Chauffage", reportData.volumeSummary.bc, "st", 1)}
                                {renderRow("Perches", reportData.volumeSummary.perches, "U", 0)}
                                {renderRow("Perchettes", reportData.volumeSummary.perchettes, "U", 0)}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader>
                        <CardTitle>Situation Financière</CardTitle>
                        <CardDescription>Avancement des paiements</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                       <div className="grid grid-cols-3 gap-4 text-center">
                           <div className="p-2 border rounded-md">
                               <p className="text-sm text-muted-foreground">Montant Global</p>
                               <p className="font-bold">{formatCurrency(reportData.financialSummary.montantConvention)}</p>
                           </div>
                           <div className="p-2 border rounded-md">
                               <p className="text-sm text-muted-foreground">Montant Payé</p>
                               <p className="font-bold text-green-600">{formatCurrency(reportData.financialSummary.totalPaye)}</p>
                           </div>
                           <div className="p-2 border rounded-md">
                               <p className="text-sm text-muted-foreground">Reste à Payer</p>
                               <p className={`font-bold ${reportData.financialSummary.resteAPayer > 0 ? 'text-red-600' : ''}`}>{formatCurrency(reportData.financialSummary.resteAPayer)}</p>
                           </div>
                       </div>
                       <div>
                           <h4 className="font-medium mb-2">Historique des versements</h4>
                           <Table>
                               <TableHeader>
                                   <TableRow>
                                       <TableHead>N° Ordre</TableHead>
                                       <TableHead>Date</TableHead>
                                       <TableHead className="text-right">Montant</TableHead>
                                   </TableRow>
                               </TableHeader>
                               <TableBody>
                                   {reportData.financialSummary.paiements.length > 0 ? (
                                       reportData.financialSummary.paiements.map((p, i) => (
                                           <TableRow key={i}>
                                               <TableCell>{p.numeroOrdre}</TableCell>
                                               <TableCell>{p.date}</TableCell>
                                               <TableCell className="text-right">{formatCurrency(p.montant)}</TableCell>
                                           </TableRow>
                                       ))
                                   ) : (
                                       <TableRow><TableCell colSpan={3} className="text-center">Aucun paiement</TableCell></TableRow>
                                   )}
                               </TableBody>
                           </Table>
                       </div>
                    </CardContent>
                </Card>
            </div>
          </div>
        ) : (
          <div className="text-center text-muted-foreground py-16 border-2 border-dashed rounded-lg">
            <p>Veuillez sélectionner une convention pour afficher sa fiche signalétique.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
