"use client";

import * as React from "react";
import { startOfWeek, endOfWeek, format, getWeek, getYear, startOfYear, addWeeks } from 'date-fns';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import type { Convention, Exploitant, FicheNavette, Lot, ShuttleSheetReportData } from "@/lib/types";
import { ShuttleSheetDocument } from "./shuttle-sheet-document";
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
        const url = `/print/analyses/shuttle-sheet/${year}/${weekNumber}`;
        window.open(url, '_blank');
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
                        
                        <Button onClick={generateReport}>Générer & Imprimer</Button>
                    </div>
                </CardContent>
            </Card>
        </>
    )
}
