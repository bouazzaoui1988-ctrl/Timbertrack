
"use client";

import * as React from "react";
import { startOfWeek, endOfWeek, format, getWeek, getYear, startOfYear, addWeeks } from 'date-fns';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import type { Convention, Exploitant, FicheNavette, Lot, ShuttleSheetFiche, ShuttleSheetReportData } from "@/lib/types";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { ShuttleSheetDocument } from "./shuttle-sheet-document";
import { Printer } from "lucide-react";
import { useRouter } from "next/navigation";


export function ShuttleSheetReport({ conventions, exploitants, allLots, allFiches, circonscriptionName }: {
    conventions: Convention[],
    exploitants: Exploitant[],
    allLots: Lot[],
    allFiches: FicheNavette[],
    circonscriptionName?: string,
}) {
    const router = useRouter();
    const currentYear = getYear(new Date());
    const currentWeek = getWeek(new Date(), { weekStartsOn: 0 });

    const [year, setYear] = React.useState<string>(currentYear.toString());
    const [weekNumber, setWeekNumber] = React.useState<string>(currentWeek.toString());
    const [previewData, setPreviewData] = React.useState<ShuttleSheetReportData | null>(null);
    
    const years = Array.from(new Set(allFiches.map(f => new Date(f.date).getFullYear()))).sort((a, b) => b - a);
    if (!years.includes(currentYear)) {
        years.unshift(currentYear);
    }
    const weeks = Array.from({ length: 53 }, (_, i) => (i + 1).toString());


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
        const { from: weekStart, to: weekEnd } = getWeekDateRange(parseInt(year), parseInt(weekNumber));

        const fichesWithDetails = allFiches.map(fiche => {
            const convention = conventions.find(c => c.id === fiche.conventionId);
            const exploitant = exploitants.find(e => e.id === convention?.exploitantId);
            const lotDetails = fiche.volumes.map(v => allLots.find(l => l.id === v.lotId)).filter((l): l is Lot => !!l);
            return {
                ...fiche,
                exploitantName: exploitant?.name || 'Inconnu',
                conventionName: convention?.name || 'Inconnue',
                dateConvention: convention?.dateConvention || '',
                lotDetails,
            } as ShuttleSheetFiche;
        });

        const filteredFiches = fichesWithDetails
            .filter(fiche => {
                 const ficheDate = new Date(fiche.date);
                 // Adjust for timezone offset before comparison
                 const userTimezoneOffset = ficheDate.getTimezoneOffset() * 60000;
                 const adjustedFicheDate = new Date(ficheDate.getTime() + userTimezoneOffset);
                 return adjustedFicheDate >= weekStart && adjustedFicheDate <= weekEnd;
            })
            .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        
        const allVolumes = filteredFiches.flatMap(f => f.volumes);
        const totals = allVolumes.reduce((acc, lot) => {
            acc.volumeBoisOeuvreM3 += lot.volumeBoisOeuvreM3 || 0;
            acc.volumeBoisIndustrieM3 += lot.volumeBoisIndustrieM3 || 0;
            acc.volumeBoisChauffageStere += lot.volumeBoisChauffageStere || 0;
            acc.nombrePerches += lot.nombrePerches || 0;
            acc.nombrePerchettes += lot.nombrePerchettes || 0;
            return acc;
        }, { volumeBoisOeuvreM3: 0, volumeBoisIndustrieM3: 0, volumeBoisChauffageStere: 0, nombrePerches: 0, nombrePerchettes: 0 });

        const weekLabel = `Semaine N°${weekNumber} / ${year} (du ${format(weekStart, "dd/MM/yyyy")} au ${format(weekEnd, "dd/MM/yyyy")})`;

        const data: ShuttleSheetReportData = {
            week: weekLabel,
            reportDate: weekEnd.toISOString(),
            fiches: filteredFiches,
            totals,
            circonscriptionName
        };
        
        setPreviewData(data);
    };
    
    const handlePrint = () => {
        if (!previewData) return;
        sessionStorage.setItem('shuttleSheetReportData', JSON.stringify(previewData));
        router.push('/print/analyses/shuttle-sheet-report');
    };


    return (
        <>
            <Card className="no-print">
                <CardHeader>
                    <CardTitle>Bilan Hebdomadaire des Fiches Navettes</CardTitle>
                    <CardDescription>Générez un rapport de toutes les fiches navettes pour une semaine donnée.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex flex-wrap items-end gap-4">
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
                        
                        <Button onClick={generateReport}>Générer le rapport</Button>
                    </div>
                </CardContent>
            </Card>

            {previewData && (
                 <Card className="mt-8 no-print">
                    <CardHeader className="flex flex-row items-center justify-between">
                        <div>
                            <CardTitle>Aperçu du Rapport</CardTitle>
                            <CardDescription>{previewData.week}</CardDescription>
                        </div>
                        <Button onClick={handlePrint} variant="outline">
                            <Printer className="mr-2 h-4 w-4" />
                            Imprimer
                        </Button>
                    </CardHeader>
                    <CardContent>
                        <div className="border rounded-lg p-4 max-h-[80vh] overflow-auto bg-gray-100">
                             <ShuttleSheetDocument {...previewData} />
                        </div>
                    </CardContent>
                </Card>
            )}

            <div className="printable-report hidden">
                {previewData ? <ShuttleSheetDocument {...previewData} /> : null}
            </div>
        </>
    )
}
