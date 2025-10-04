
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
import type { Convention, Paiement } from "@/lib/types";
import { Banknote, CalendarDays, Hash, Landmark, CalendarClock } from "lucide-react";

type FinancialSummaryProps = {
  conventions: Convention[];
  allPaiements: Paiement[];
};

export function FinancialSummary({
  conventions,
  allPaiements,
}: FinancialSummaryProps) {
  const [selectedConventionId, setSelectedConventionId] = React.useState<string | null>(null);

  const summary = React.useMemo(() => {
    if (!selectedConventionId) return null;

    const convention = conventions.find(c => c.id === selectedConventionId);
    if (!convention) return null;

    const paiementsForConvention = allPaiements.filter(p => p.conventionId === selectedConventionId);

    const montantPaye = paiementsForConvention.reduce((acc, p) => acc + p.montantPaiement, 0);
    const nombreTranches = paiementsForConvention.length;
    
    const derniereDatePaiement = paiementsForConvention.length > 0 
        ? paiementsForConvention.reduce((latest, p) => new Date(p.datePaiement) > new Date(latest.datePaiement) ? p : latest).datePaiement
        : "N/A";
    
    const dateCloture = new Date(convention.dateLancement);
    dateCloture.setDate(dateCloture.getDate() + convention.delaiInitial);
    const formattedDateCloture = dateCloture.toLocaleDateString('fr-FR');


    return {
        montantGlobal: convention.montant,
        montantPaye,
        nombreTranches,
        derniereDatePaiement,
        resteAPayer: convention.montant - montantPaye,
        dateCloture: formattedDateCloture,
    };
  }, [selectedConventionId, conventions, allPaiements]);
  
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('fr-DZ', { style: 'currency', currency: 'DZD', minimumFractionDigits: 2 }).format(amount);
  }
  
  const formatDate = (dateString?: string) => {
    if (!dateString || dateString === 'N/A') return 'N/A';
    const date = new Date(dateString);
    const userTimezoneOffset = date.getTimezoneOffset() * 60000;
    const adjustedDate = new Date(date.getTime() + userTimezoneOffset);
    return adjustedDate.toLocaleDateString('fr-FR');
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Situation Financière par Convention</CardTitle>
        <CardDescription>
          Sélectionnez une convention pour voir le résumé des paiements.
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
        {selectedConventionId && summary ? (
            <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-6">
                 <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Montant Convention</CardTitle>
                    <Landmark className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                    <div className="text-2xl font-bold">{formatCurrency(summary.montantGlobal)}</div>
                     <p className="text-xs text-muted-foreground">Montant total du contrat</p>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Montant Payé</CardTitle>
                    <Banknote className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                    <div className="text-2xl font-bold">{formatCurrency(summary.montantPaye)}</div>
                    <p className="text-xs text-muted-foreground">Total des paiements reçus</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Reste à Payer</CardTitle>
                    <Banknote className="h-4 w-4 text-destructive" />
                    </CardHeader>
                    <CardContent>
                    <div className={`text-2xl font-bold ${summary.resteAPayer > 0 ? 'text-destructive' : 'text-green-600'}`}>{formatCurrency(summary.resteAPayer)}</div>
                    <p className="text-xs text-muted-foreground">Solde restant du contrat</p>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Tranches Payées</CardTitle>
                    <Hash className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                    <div className="text-2xl font-bold">{summary.nombreTranches}</div>
                    <p className="text-xs text-muted-foreground">Nombre de versements</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Dernier Paiement</CardTitle>
                    <CalendarDays className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                    <div className="text-2xl font-bold">{formatDate(summary.derniereDatePaiement)}</div>
                     <p className="text-xs text-muted-foreground">Date du versement le plus récent</p>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Date de Clôture</CardTitle>
                    <CalendarClock className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                    <div className="text-2xl font-bold">{summary.dateCloture}</div>
                     <p className="text-xs text-muted-foreground">Échéance du contrat</p>
                    </CardContent>
                </Card>
            </div>
        ) : (
            <div className="text-center text-muted-foreground py-8">
                Veuillez sélectionner une convention pour afficher le résumé financier.
            </div>
        )}
      </CardContent>
    </Card>
  );
}
