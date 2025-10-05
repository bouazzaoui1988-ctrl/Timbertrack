"use client";

import * as React from "react";
import { startOfWeek, endOfWeek, format, getWeek, getYear, startOfYear, addWeeks } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import type { Convention, Exploitant, FicheNavette, Lot, ShuttleSheetReportData } from "@/lib/types";
import { ShuttleSheetDocument } from "./shuttle-sheet-document";
import { cn } from "@/lib/utils";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";


export function ShuttleSheetReport({ conventions, exploitants, allLots, allFiches }: {
    conventions: Convention[],
    exploitants: Exploitant[],
    allLots: Lot[],
    allFiches: FicheNavette[],
}) {
    const currentYear = getYear(new Date());
    const currentWeek = getWeek(new Date(), { weekStartsOn: 0 });

    const [year, setYear] = React.useState<string>(currentYear.toString());
    const [weekNumber, setWeekNumber] = React.useState<string>(currentWeek.toString());
    const [selectedConventionId, setSelectedConventionId] = React.useState<string | null>(null);

    const [reportData, setReportData] = React.useState<ShuttleSheetReportData | null>(null);

    const years = Array.from(new Set(allFiches.map(f => new Date(f.date).getFullYear()))).sort((a, b) => b - a);
    if (!years.includes(currentYear)) {
        years.unshift(currentYear);
    }
    const weeks = Array.from({ length: 52 }, (_, i) => (i + 1).toString());


    const getWeekDateRange = (year: number, weekNum: number) => {
        const firstDayOfYear = startOfYear(new Date(year, 0, 1));
        const targetDay = addWeeks(firstDayOfYear, weekNum - 1);
        const from = startOfWeek(targetDay, { weekStartsOn: 0 }); // Sunday
        const to = endOfWeek(targetDay, { weekStartsOn: 0 }); // Saturday
        return { from, to };
    };

    const { from, to } = getWeekDateRange(parseInt(year), parseInt(weekNumber));
    const weekDateRangeLabel = `Du ${format(from, "dd/MM/yyyy")} au ${format(to, "dd/MM/yyyy")}`;

    const generateReport = () => {
        if (!selectedConventionId) {
            alert("Veuillez sélectionner une convention.");
            return;
        }

        const convention = conventions.find(c => c.id === selectedConventionId);
        const exploitant = exploitants.find(e => e.id === convention?.exploitantId);
        if (!convention || !exploitant) return;

        const { from, to } = getWeekDateRange(parseInt(year), parseInt(weekNumber));

        const fichesForConvention = allFiches.filter(f => f.conventionId === selectedConventionId);

        const filteredFiches = fichesForConvention.filter(fiche => {
            const ficheDate = new Date(fiche.date);
            return ficheDate >= from && ficheDate <= to;
        });
        
        const allVolumes = filteredFiches.flatMap(f => f.volumes);
        const totals = allVolumes.reduce((acc, lot) => {
            acc.volumeBoisOeuvreM3 += lot.volumeBoisOeuvreM3 || 0;
            acc.volumeBoisIndustrieM3 += lot.volumeBoisIndustrieM3 || 0;
            acc.volumeBoisChauffageStere += lot.volumeBoisChauffageStere || 0;
            acc.nombrePerches += lot.nombrePerches || 0;
            acc.nombrePerchettes += lot.nombrePerchettes || 0;
            return acc;
        }, { volumeBoisOeuvreM3: 0, volumeBoisIndustrieM3: 0, volumeBoisChauffageStere: 0, nombrePerches: 0, nombrePerchettes: 0 });

        const weekLabel = `Semaine N°${weekNumber} (du ${format(from, "dd/MM/yyyy")} au ${format(to, "dd/MM/yyyy")})`;

        setReportData({
            convention,
            exploitant,
            week: weekLabel,
            fiches: filteredFiches,
            lots: allLots.filter(l => l.conventionId === selectedConventionId),
            totals,
        });
    };

    React.useEffect(() => {
        if(reportData) {
            const handleBeforePrint = () => document.body.classList.add('is-printing-report');
            const handleAfterPrint = () => document.body.classList.remove('is-printing-report');
    
            window.addEventListener('beforeprint', handleBeforePrint);
            window.addEventListener('afterprint', handleAfterPrint);
            
            window.print();
    
            return () => {
                window.removeEventListener('beforeprint', handleBeforePrint);
                window.removeEventListener('afterprint', handleAfterPrint);
            };
        }
    }, [reportData]);

    return (
        <>
             <style>{`
                @media print {
                    body.is-printing-report > *:not(.printable-report) {
                        display: none !important;
                    }
                    body.is-printing-report .printable-report {
                        display: block !important;
                        position: absolute;
                        top: 0;
                        left: 0;
                        width: 100%;
                    }
                }
            `}</style>
            <Card className="no-print">
                <CardHeader>
                    <CardTitle>Bilan Hebdomadaire des Fiches Navettes</CardTitle>
                    <CardDescription>Générez un rapport des fiches navettes pour une semaine donnée.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex flex-wrap items-end gap-4">
                        <div className="space-y-2">
                            <Label>Convention</Label>
                            <Select onValueChange={setSelectedConventionId} value={selectedConventionId || undefined}>
                                <SelectTrigger className="w-[300px]"><SelectValue placeholder="Sélectionner une convention..." /></SelectTrigger>
                                <SelectContent>{conventions.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label>Année</Label>
                            <Select value={year} onValueChange={setYear}>
                                <SelectTrigger className="w-[120px]"><SelectValue /></SelectTrigger>
                                <SelectContent>{years.map(y => <SelectItem key={y} value={y.toString()}>{y}</SelectItem>)}</SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label>Semaine N°</Label>
                            <Select value={weekNumber} onValueChange={setWeekNumber}>
                                <SelectTrigger className="w-[120px]"><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    {weeks.map(w => <SelectItem key={w} value={w}>{w}</SelectItem>)}
                                </SelectContent>
                            </Select>
                        </div>
                         <div className="space-y-2">
                            <Label>Période</Label>
                            <Input readOnly value={weekDateRangeLabel} className="w-[240px] bg-muted" />
                        </div>
                        
                        <Button onClick={generateReport}>Générer & Imprimer</Button>
                    </div>
                </CardContent>
            </Card>
             <div className="printable-report hidden">
                {reportData ? <ShuttleSheetDocument {...reportData} /> : null}
            </div>
        </>
    )
}
