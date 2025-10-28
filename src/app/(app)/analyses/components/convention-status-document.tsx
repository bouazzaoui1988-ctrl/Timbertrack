
"use client";

import * as React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableFooter } from "@/components/ui/table";
import type { ConventionStatusData, LotSummary } from "@/lib/types";

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('fr-DZ', { style: 'currency', currency: 'DZD', minimumFractionDigits: 2 }).format(amount);
};

const renderLotRow = (title: string, data: LotSummary, key: keyof Omit<LotSummary, 'lotNumero'>, unit: string, decimals: number = 2) => {
    const rowData = data[key];
    const reste = rowData.autorise - rowData.realise;
    const taux = rowData.autorise > 0 ? (rowData.realise / rowData.autorise) * 100 : 0;
    return (
        <TableRow key={title}>
            <TableCell className="pl-8">{title} ({unit})</TableCell>
            <TableCell className="text-right">{rowData.prevu.toFixed(decimals)}</TableCell>
            <TableCell className="text-right">{rowData.autorise.toFixed(decimals)}</TableCell>
            <TableCell className="text-right">{rowData.realise.toFixed(decimals)}</TableCell>
            <TableCell className={`text-right font-bold ${reste < 0 ? 'text-red-600' : 'text-green-600'}`}>{reste.toFixed(decimals)}</TableCell>
            <TableCell className="text-right font-semibold">{taux.toFixed(1)}%</TableCell>
        </TableRow>
    );
};


export function ConventionStatusDocument({ conventionName, exploitantName, lotsSummary, financialSummary, circonscriptionName, dateLancement, delaiInitial }: ConventionStatusData) {
    const formatDate = (dateString?: string) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        // Quick fix for timezone issues
        const userTimezoneOffset = date.getTimezoneOffset() * 60000;
        const adjustedDate = new Date(date.getTime() + userTimezoneOffset);
        return adjustedDate.toLocaleDateString('fr-FR', {day: '2-digit', month: '2-digit', year: 'numeric'});
    }
    
    const totals: LotSummary = lotsSummary.reduce((acc, lot) => {
        acc.bo.prevu += lot.bo.prevu;
        acc.bo.autorise += lot.bo.autorise;
        acc.bo.realise += lot.bo.realise;
        acc.bi.prevu += lot.bi.prevu;
        acc.bi.autorise += lot.bi.autorise;
        acc.bi.realise += lot.bi.realise;
        acc.bc.prevu += lot.bc.prevu;
        acc.bc.autorise += lot.bc.autorise;
        acc.bc.realise += lot.bc.realise;
        acc.perches.prevu += lot.perches.prevu;
        acc.perches.autorise += lot.perches.autorise;
        acc.perches.realise += lot.perches.realise;
        acc.perchettes.prevu += lot.perchettes.prevu;
        acc.perchettes.autorise += lot.perchettes.autorise;
        acc.perchettes.realise += lot.perchettes.realise;
        return acc;
    }, { 
        lotNumero: 'Total', 
        bo: { prevu: 0, autorise: 0, realise: 0 },
        bi: { prevu: 0, autorise: 0, realise: 0 },
        bc: { prevu: 0, autorise: 0, realise: 0 },
        perches: { prevu: 0, autorise: 0, realise: 0 },
        perchettes: { prevu: 0, autorise: 0, realise: 0 },
    });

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
                        <CardDescription>Avancement des volumes exploités par lot</CardDescription>
                    </CardHeader>
                    <CardContent>
                         <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-[200px]">Lot / Catégorie</TableHead>
                                    <TableHead className="text-right">Prévu</TableHead>
                                    <TableHead className="text-right">Autorisé</TableHead>
                                    <TableHead className="text-right">Réalisé</TableHead>
                                    <TableHead className="text-right">Reste</TableHead>
                                    <TableHead className="text-right">Taux (%)</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {lotsSummary.map(lot => (
                                    <React.Fragment key={lot.lotNumero}>
                                        <TableRow className="bg-muted/50">
                                            <TableCell colSpan={6} className="font-bold">Lot N°{lot.lotNumero}</TableCell>
                                        </TableRow>
                                        {renderLotRow("Bois d'Oeuvre", lot, "bo", "m³", 2)}
                                        {renderLotRow("Bois d'Industrie", lot, "bi", "m³", 2)}
                                        {renderLotRow("Bois de Chauffage", lot, "bc", "st", 1)}
                                        {renderLotRow("Perches", lot, "perches", "U", 0)}
                                        {renderLotRow("Perchettes", lot, "perchettes", "U", 0)}
                                    </React.Fragment>
                                ))}
                            </TableBody>
                            <TableFooter>
                                 <TableRow className="bg-primary/10">
                                    <TableCell colSpan={6} className="font-extrabold text-lg">Total Convention</TableCell>
                                </TableRow>
                                {renderLotRow("Total Bois d'Oeuvre", totals, "bo", "m³", 2)}
                                {renderLotRow("Total Bois d'Industrie", totals, "bi", "m³", 2)}
                                {renderLotRow("Total Bois de Chauffage", totals, "bc", "st", 1)}
                                {renderLotRow("Total Perches", totals, "perches", "U", 0)}
                                {renderLotRow("Total Perchettes", totals, "perchettes", "U", 0)}
                            </TableFooter>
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
