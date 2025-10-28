
"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { ConventionStatusData } from "@/lib/types";

type SummaryRow = {
  prevu: number;
  autorise: number;
  realise: number;
};

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('fr-DZ', { style: 'currency', currency: 'DZD', minimumFractionDigits: 2 }).format(amount);
};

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
};

export function ConventionStatusDocument({ conventionName, exploitantName, volumeSummary, financialSummary, circonscriptionName, dateLancement, delaiInitial }: ConventionStatusData) {
    const formatDate = (dateString?: string) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        // Quick fix for timezone issues
        const userTimezoneOffset = date.getTimezoneOffset() * 60000;
        const adjustedDate = new Date(date.getTime() + userTimezoneOffset);
        return adjustedDate.toLocaleDateString('fr-FR', {day: '2-digit', month: '2-digit', year: 'numeric'});
    }
    
    return (
        <div className="bg-white p-4 font-sans text-black">
            <header className="text-center mb-6">
                {circonscriptionName && <p className="text-lg font-semibold">Circonscription des forêts de {circonscriptionName}</p>}
                <h1 className="text-2xl font-bold underline uppercase">Fiche Signalétique de la Convention</h1>
            </header>
            
            <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
                <div>
                    <p><strong>Convention :</strong> {conventionName}</p>
                    <p><strong>Exploitant :</strong> {exploitantName}</p>
                </div>
                <div className="text-right">
                    <p><strong>Date de Lancement :</strong> {formatDate(dateLancement)}</p>
                    <p><strong>Délai Initial :</strong> {delaiInitial} jours</p>
                </div>
            </div>

            <div className="space-y-6">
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
                                {renderRow("Bois d'Oeuvre", volumeSummary.bo, "m³", 2)}
                                {renderRow("Bois d'Industrie", volumeSummary.bi, "m³", 2)}
                                {renderRow("Bois de Chauffage", volumeSummary.bc, "st", 1)}
                                {renderRow("Perches", volumeSummary.perches, "U", 0)}
                                {renderRow("Perchettes", volumeSummary.perchettes, "U", 0)}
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
                               <p className="font-bold">{formatCurrency(financialSummary.montantConvention)}</p>
                           </div>
                           <div className="p-2 border rounded-md">
                               <p className="text-sm text-muted-foreground">Montant Payé</p>
                               <p className="font-bold text-green-600">{formatCurrency(financialSummary.totalPaye)}</p>
                           </div>
                           <div className="p-2 border rounded-md">
                               <p className="text-sm text-muted-foreground">Reste à Payer</p>
                               <p className={`font-bold ${financialSummary.resteAPayer > 0 ? 'text-red-600' : ''}`}>{formatCurrency(financialSummary.resteAPayer)}</p>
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
                                   {financialSummary.paiements.length > 0 ? (
                                       financialSummary.paiements.map((p, i) => (
                                           <TableRow key={i}>
                                               <TableCell>{p.numeroOrdre}</TableCell>
                                               <TableCell>{formatDate(p.date)}</TableCell>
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
    )
}
