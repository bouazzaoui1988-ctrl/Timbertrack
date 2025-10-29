
"use client";

import * as React from "react";
import { startOfWeek, endOfWeek, format, getWeek, getYear, startOfYear, addWeeks, lastDayOfMonth, lastDayOfQuarter, lastDayOfYear } from 'date-fns';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import type { Convention, Exploitant, FicheNettoyage, CleaningReportData, CleaningFiche, Lot } from "@/lib/types";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Printer } from "lucide-react";
import { useRouter } from "next/navigation";
import { CleaningReportDocument } from "./cleaning-report-document";

type ReportType = 'monthly' | 'quarterly' | 'annual' | 'weekly';

const months = [
    { value: "0", label: "Janvier" }, { value: "1", label: "Février" }, { value: "2", label: "Mars" },
    { value: "3", label: "Avril" }, { value: "4", label: "Mai" }, { value: "5", label: "Juin" },
    { value: "6", label: "Juillet" }, { value: "7", label: "Août" }, { value: "8", label: "Septembre" },
    { value: "9", label: "Octobre" }, { value: "10", label: "Novembre" }, { value: "11", label: "Décembre" }
];
const quarters = [
    { value: "1", label: "1er Trimestre (Jan-Mar)" }, { value: "2", label: "2ème Trimestre (Avr-Juin)" },
    { value: "3", label: "3ème Trimestre (Juil-Sept)" }, { value: "4", label: "4ème Trimestre (Oct-Déc)" }
];

export function CleaningReport({ conventions, exploitants, allFichesNettoyage, allLots, circonscriptionName }: {
    conventions: Convention[],
    exploitants: Exploitant[],
    allFichesNettoyage: FicheNettoyage[],
    allLots: Lot[],
    circonscriptionName?: string,
}) {
    const router = useRouter();
    const [reportType, setReportType] = React.useState<ReportType>('monthly');
    const [year, setYear] = React.useState<string>(new Date().getFullYear().toString());
    const [month, setMonth] = React.useState<string>(new Date().getMonth().toString());
    const [quarter, setQuarter] = React.useState<string>("1");
    const [weekNumber, setWeekNumber] = React.useState<string>(getWeek(new Date(), { weekStartsOn: 0 }).toString());

    const [reportData, setReportData] = React.useState<CleaningReportData | null>(null);

    const years = Array.from(new Set(allFichesNettoyage.map(f => new Date(f.date).getFullYear()))).sort((a, b) => b - a);
    if (!years.includes(new Date().getFullYear())) {
        years.unshift(new Date().getFullYear());
    }
    const weeks = Array.from({ length: 53 }, (_, i) => (i + 1).toString());

    const getWeekDateRange = (year: number, weekNum: number) => {
        const firstDayOfYear = startOfYear(new Date(year, 0, 1));
        const targetDay = addWeeks(firstDayOfYear, weekNum - 1);
        const from = startOfWeek(targetDay, { weekStartsOn: 0 }); // Sunday
        const to = endOfWeek(targetDay, { weekStartsOn: 0 }); // Saturday
        return { from, to };
    };

    const generateReport = () => {
        const yearNum = parseInt(year);
        const monthNum = parseInt(month);
        const quarterNum = parseInt(quarter);
        const weekNum = parseInt(weekNumber);
        
        const { from: weekStart, to: weekEnd } = getWeekDateRange(yearNum, weekNum);

        let reportEndDate: Date;
        let period = "";

        const checkDate = (date: Date) => {
            if (date.getFullYear() !== yearNum) return false;
            switch(reportType) {
                case 'weekly':
                    reportEndDate = weekEnd;
                    period = `Semaine N°${weekNumber} / ${year}`;
                    return date >= weekStart && date <= weekEnd;
                case 'monthly':
                    reportEndDate = lastDayOfMonth(new Date(yearNum, monthNum));
                    period = `${months.find(m => m.value === month)?.label} ${year}`;
                    return date.getMonth() === monthNum;
                case 'quarterly':
                    reportEndDate = lastDayOfQuarter(new Date(yearNum, (quarterNum - 1) * 3));
                    period = `${quarters.find(q => q.value === quarter)?.label} ${year}`;
                    const dateQuarter = Math.floor(date.getMonth() / 3) + 1;
                    return dateQuarter === quarterNum;
                case 'annual':
                    reportEndDate = lastDayOfYear(new Date(yearNum, 0, 1));
                    period = `Année ${year}`;
                    return true;
                default:
                    return false;
            }
        };

        const fichesWithDetails = allFichesNettoyage.map(fiche => {
            const convention = conventions.find(c => c.id === fiche.conventionId);
            const exploitant = exploitants.find(e => e.id === convention?.exploitantId);
            const lot = allLots.find(l => l.id === fiche.lotId);
            return {
                ...fiche,
                conventionName: convention?.name || 'Inconnue',
                exploitantName: exploitant?.name || 'Inconnu',
                lotNumero: lot?.numero || 'Inconnu',
            } as CleaningFiche;
        });

        const filteredFiches = fichesWithDetails
            .filter(fiche => {
                 const ficheDate = new Date(fiche.date);
                 const userTimezoneOffset = ficheDate.getTimezoneOffset() * 60000;
                 const adjustedFicheDate = new Date(ficheDate.getTime() + userTimezoneOffset);
                 return checkDate(adjustedFicheDate);
            })
            .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        
        // This is to ensure the period and reportEndDate are set even if there are no fiches
        checkDate(new Date());

        const totals = filteredFiches.reduce((acc, f) => {
            acc.surface += f.surface || 0;
            acc.volumeDebritM3 += f.volumeDebritM3 || 0;
            acc.nombreOuvriers += f.nombreOuvriers || 0;
            acc.nombreBucherons += f.nombreBucherons || 0;
            return acc;
        }, { surface: 0, volumeDebritM3: 0, nombreOuvriers: 0, nombreBucherons: 0 });


        const finalReportData: CleaningReportData = {
            period,
            reportDate: reportEndDate!.toISOString(),
            fiches: filteredFiches,
            totals,
            circonscriptionName
        };

        setReportData(finalReportData);
        sessionStorage.setItem('cleaningReportData', JSON.stringify(finalReportData));
    };
    
    const handlePrint = () => {
        if (!reportData) return;
        router.push('/print/analyses/cleaning-report');
    }

    return (
        <>
            <Card className="no-print">
                <CardHeader>
                    <CardTitle>Bilan des Opérations de Nettoyage</CardTitle>
                    <CardDescription>Générez des rapports périodiques sur les travaux de nettoyage.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex flex-wrap items-end gap-4">
                        <div className="space-y-2">
                             <Label>Type de Rapport</Label>
                            <Select value={reportType} onValueChange={(v) => setReportType(v as ReportType)}>
                                <SelectTrigger className="w-[180px]"><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="weekly">Hebdomadaire</SelectItem>
                                    <SelectItem value="monthly">Mensuel</SelectItem>
                                    <SelectItem value="quarterly">Trimestriel</SelectItem>
                                    <SelectItem value="annual">Annuel</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label>Année</Label>
                            <Select value={year} onValueChange={setYear}>
                                <SelectTrigger className="w-[120px]"><SelectValue /></SelectTrigger>
                                <SelectContent>{years.map(y => <SelectItem key={y} value={y.toString()}>{y}</SelectItem>)}</SelectContent>
                            </Select>
                        </div>
                        {reportType === 'weekly' && (
                            <div className="space-y-2">
                                <Label>Semaine N°</Label>
                                <Select value={weekNumber} onValueChange={setWeekNumber}>
                                    <SelectTrigger className="w-[120px]"><SelectValue /></SelectTrigger>
                                    <SelectContent>{weeks.map(w => <SelectItem key={w} value={w}>{w}</SelectItem>)}</SelectContent>
                                </Select>
                            </div>
                        )}
                        {reportType === 'monthly' && (
                            <div className="space-y-2">
                                <Label>Mois</Label>
                                <Select value={month} onValueChange={setMonth}>
                                    <SelectTrigger className="w-[180px]"><SelectValue /></SelectTrigger>
                                    <SelectContent>{months.map(m => <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>)}</SelectContent>
                                </Select>
                            </div>
                        )}
                         {reportType === 'quarterly' && (
                            <div className="space-y-2">
                                <Label>Trimestre</Label>
                                <Select value={quarter} onValueChange={setQuarter}>
                                    <SelectTrigger className="w-[220px]"><SelectValue /></SelectTrigger>
                                    <SelectContent>{quarters.map(q => <SelectItem key={q.value} value={q.value}>{q.label}</SelectItem>)}</SelectContent>
                                </Select>
                            </div>
                        )}
                        <Button onClick={generateReport}>Générer le rapport</Button>
                    </div>
                </CardContent>
            </Card>

            {reportData && (
                 <Card className="mt-8 no-print">
                    <CardHeader className="flex flex-row items-center justify-between">
                        <div>
                            <CardTitle>Aperçu du Rapport de Nettoyage</CardTitle>
                            <CardDescription>{reportData.period}</CardDescription>
                        </div>
                        <Button onClick={handlePrint} variant="outline">
                            <Printer className="mr-2 h-4 w-4" />
                            Imprimer
                        </Button>
                    </CardHeader>
                    <CardContent>
                        <div className="border rounded-lg p-4 max-h-[80vh] overflow-auto bg-gray-100">
                             <CleaningReportDocument {...reportData} />
                        </div>
                    </CardContent>
                </Card>
            )}
        </>
    )
}
