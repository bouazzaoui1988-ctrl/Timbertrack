"use client";

import * as React from "react";
import { addDays, startOfWeek, endOfWeek, format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { DateRange } from "react-day-picker";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarIcon } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import type { Convention, Exploitant, FicheNavette, Lot, ShuttleSheetReportData } from "@/lib/types";
import { ShuttleSheetDocument } from "./shuttle-sheet-document";
import { cn } from "@/lib/utils";


export function ShuttleSheetReport({ conventions, exploitants, allLots, allFiches }: {
    conventions: Convention[],
    exploitants: Exploitant[],
    allLots: Lot[],
    allFiches: FicheNavette[],
}) {
    const [date, setDate] = React.useState<DateRange | undefined>({
        from: startOfWeek(new Date(), { weekStartsOn: 0 }),
        to: endOfWeek(new Date(), { weekStartsOn: 0 }),
    });
    const [selectedConventionId, setSelectedConventionId] = React.useState<string | null>(null);

    const [reportData, setReportData] = React.useState<ShuttleSheetReportData | null>(null);

    const generateReport = () => {
        if (!selectedConventionId) {
            alert("Veuillez sélectionner une convention.");
            return;
        }
        if (!date || !date.from || !date.to) {
            alert("Veuillez sélectionner une semaine.");
            return;
        }

        const convention = conventions.find(c => c.id === selectedConventionId);
        const exploitant = exploitants.find(e => e.id === convention?.exploitantId);
        if (!convention || !exploitant) return;

        const fichesForConvention = allFiches.filter(f => f.conventionId === selectedConventionId);

        const filteredFiches = fichesForConvention.filter(fiche => {
            const ficheDate = new Date(fiche.date);
            return ficheDate >= date.from! && ficheDate <= date.to!;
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

        const week = `Semaine du ${format(date.from, "dd/MM/yyyy")} au ${format(date.to, "dd/MM/yyyy")}`;

        setReportData({
            convention,
            exploitant,
            week,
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
                            <label>Convention</label>
                            <Select onValueChange={setSelectedConventionId} value={selectedConventionId || undefined}>
                                <SelectTrigger className="w-[300px]"><SelectValue placeholder="Sélectionner une convention..." /></SelectTrigger>
                                <SelectContent>{conventions.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
                            </Select>
                        </div>
                        <div className="grid gap-2">
                            <label>Semaine</label>
                            <Popover>
                                <PopoverTrigger asChild>
                                <Button
                                    id="date"
                                    variant={"outline"}
                                    className={cn(
                                    "w-[300px] justify-start text-left font-normal",
                                    !date && "text-muted-foreground"
                                    )}
                                >
                                    <CalendarIcon className="mr-2 h-4 w-4" />
                                    {date?.from ? (
                                    date.to ? (
                                        <>
                                        {format(date.from, "LLL dd, y")} -{" "}
                                        {format(date.to, "LLL dd, y")}
                                        </>
                                    ) : (
                                        format(date.from, "LLL dd, y")
                                    )
                                    ) : (
                                    <span>Choisissez une semaine</span>
                                    )}
                                </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0" align="start">
                                <Calendar
                                    initialFocus
                                    mode="range"
                                    defaultMonth={date?.from}
                                    selected={date}
                                    onSelect={setDate}
                                    numberOfMonths={1}
                                    locale={fr}
                                    showWeekNumber
                                />
                                </PopoverContent>
                            </Popover>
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
