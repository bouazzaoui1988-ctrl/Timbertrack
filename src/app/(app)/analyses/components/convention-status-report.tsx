
"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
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
import { Button } from "@/components/ui/button";
import { Printer } from "lucide-react";
import { ConventionStatusDocument } from "./convention-status-document";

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
  const router = useRouter();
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
        })).sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime()),
    }

    return {
        conventionName: convention.name,
        dateLancement: convention.dateLancement,
        delaiInitial: convention.delaiInitial,
        exploitantName: exploitant?.name || "Inconnu",
        circonscriptionName: circonscriptionName,
        volumeSummary,
        financialSummary
    }

  }, [selectedConventionId, conventions, exploitants, allLots, allPermis, allFiches, allPaiements, circonscriptionName]);
  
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

  const handlePrint = () => {
    if (!reportData) return;
    sessionStorage.setItem('conventionStatusReportData', JSON.stringify(reportData));
    router.push('/print/analyses/convention-status');
  }


  return (
    <Card className="no-print">
      <CardHeader>
        <CardTitle>Fiche Signalétique par Convention</CardTitle>
        <CardDescription>
          Sélectionnez une convention pour afficher son état de suivi détaillé.
        </CardDescription>
        <div className="pt-2 flex gap-4 items-center">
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
           {reportData && (
             <Button onClick={handlePrint} variant="outline" size="sm">
                <Printer className="mr-2 h-4 w-4" />
                Imprimer
            </Button>
           )}
        </div>
      </CardHeader>
      <CardContent>
        {reportData ? (
          <div className="space-y-6">
            <ConventionStatusDocument {...reportData} />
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
